/************************************************
 * @파일명 : splymtMtchngReg.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 08. 03. 오후 2:00:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 2023-08-03 최초 생성
 * [2023-08-30, Gyu.Ha.Baek] PRE 반영
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//=================================================================================
// [Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 조회조건에 EnterKey 활성화
    util.Group.initSearchBox(app, "grpSearch");
    
    // 기존 화면에서 전달받은 Grid의 선택된 rowData를 그대로 저장 후 조회에 사용
    var voInitValue = app.getHostProperty("initValue");
    if(!ValueUtil.isNull(voInitValue)){
        app.lookup("dmSave").build(voInitValue.gridRowData);
        console.log("voInitValue.gridRowData ::: ", voInitValue.gridRowData);
//        console.log("dmSave ::: ", app.lookup("dmSave").getDatas());
//        var TRPR_NM = voInitValue.gridRowData.TRPR_NM;
//        if(!ValueUtil.isNull(TRPR_NM)){
//            app.lookup("dmSearch").setValue("TRPR_NM", TRPR_NM);
//        }
    }
    
    // 목록 조회    
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            doList();
            
        }
        
    });
     
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btnTrprSave"], [], ["btnDelete"], ["btnSave"]);
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            
            // 그리드 내용이 존재할 경우 첫번째 로우 기본 선택
            if(app.lookup("dsList").getRowCount() > 0){
                util.Grid.selectRow(app, "grdList", 0);             
            }
            // 상세 데이터 재처리    
            app.lookup("grp60").redraw();
            
        }
        
    });
    
}

/**
 * 버튼 숨김처리 활성화
 * @param btnId - 버튼ID
 * @param visibleBoolean - 활성화여부
 */
function btnStatus(btnId, visibleBoolean){ 
    /** @type cpr.controls.UIControl */
    var btnObj = app.lookup(btnId);
    btnObj.visible = visibleBoolean;
    
}

/**
 * 저장
 */
function doSave(type){
        
    var msg = "";
    var rowData = app.lookup("grdList").getSelectedRow();

    // 매칭 해제인 경우는 값을 비우고, 아닌 경우 현재 로그인 담당자의 정보와 AEB130에 등록된 수급자관리번호를 저장한다. 
    if(type == "DELETE"){
        app.lookup("dmSave").setValue("RECIPI_MNG_NO", "");
        app.lookup("dmSave").setValue("MTCHNG_PIC_ENFSN_NO", "");
        app.lookup("dmSave").setValue("MTCHNG_PIC_INST_NO", "");
        app.lookup("dmSave").setValue("MTCHNG_PIC_TELNO", "");
        app.lookup("dmSave").setValue("MTCHNG_YMD", "");
        msg = "수급자관리번호를 매칭해제하시겠습니까?";
    }else{
        app.lookup("dmSave").setValue("MTCHNG_PIC_ENFSN_NO", util.Auth.getUserInfo(app, "ENFSN_NO"));
        app.lookup("dmSave").setValue("MTCHNG_PIC_INST_NO", util.Auth.getUserInfo(app, "INST_NO"));
        app.lookup("dmSave").setValue("MTCHNG_PIC_TELNO", util.Auth.getUserInfo(app, "WRD_TELNO"));
        // 오늘일자(YYYYMMDD)를 매칭일자로 지정한다.
        app.lookup("dmSave").setValue("MTCHNG_YMD", moment().subtract(0, "months").format("YYYYMMDD"));
        msg = "수급자관리번호를 매칭하시겠습니까?";
    }
    
    console.log("가기 전의 dmSave ::: ", app.lookup("dmSave").getDatas());
    
    util.Msg.confirm(app, msg, null, function(){
        //조회 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess) {
                // 조회 목록 재처리
                doList();
            }   
        }); 
        /*확인버튼 콜백*/
    }, function(){
         /*취소버튼 콜백*/            
    }, "알림", null, true);
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    app.lookup("dmSearch").reset();
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    
    /*
     * 지자체 사용자가 아닌 경우 정렬 및 신규 버튼 숨김처리
     * 공통코드의 AUTHRT_SE_CD의 ADDTNG_MNG_VALUE1 값을 보면 지자체 관련 담당자는 모두 U01이므로 해당 값으로 설정
     */
    if(util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") == "U01"){
        
        // 선택한 그리드 로우 데이터
        var grdRowData = app.lookup("grdList").getSelectedRow();
        
        // 수급자 관리번호가 없는 경우 저장버튼 활성화, 있는 경우 저장 버튼 숨김 처리
        var recipiMngNo = grdRowData.getValue("RECIPI_MNG_NO");
        if(!ValueUtil.isNull(recipiMngNo)){
            btnStatus("btnSave", true);
            app.lookup("dmSave").setValue("RECIPI_MNG_NO", recipiMngNo);
        }else{
            btnStatus("btnSave", false);
        }
        
        // 현재 매칭되어있는 수급자 관리번호가 있는 경우 매칭해제 버튼 활성화, 없는 경우 해제 버튼 숨김 처리
        var matchRecipiMngNo = grdRowData.getValue("MATCH_RECIPI_MNG_NO");
        if(!ValueUtil.isNull(matchRecipiMngNo)){
            btnStatus("btnDelete", true);
        }else{
            btnStatus("btnDelete", false);
        }
        
    }
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 필수 값 확인
    if (!util.validate(app, "grp60")) return false;
    
    // 선택한 그리드 로우 데이터
    var grdRowData = app.lookup("grdList").getSelectedRow();
    
    // 대상자명으로 선택된 내용이 존재하는지 확인 
    var trprNm = grdRowData.getValue("TRPR_NM");
    if(ValueUtil.isNull(trprNm)){
        util.Msg.alert(app, "저장할 대상자를 선택 바랍니다.");
        return;
    }else{
        
        // 수급자관리번호 존재하는지 확인 
        var recipiMngNo = grdRowData.getValue("RECIPI_MNG_NO");
        if(ValueUtil.isNull(recipiMngNo)){
            util.Msg.alert(app, "저장할 수급자관리번호를 선택 바랍니다.");
            return;
        }else{
            
            doSave("SAVE");

        }
        
    }    
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    doSave("DELETE");
        
}