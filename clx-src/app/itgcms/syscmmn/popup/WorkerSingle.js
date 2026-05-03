/************************************************
 * @파일명 : AddressSingle.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 5. 18. 오후 2:58:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var changeOnly = voInitValue["changeOnly"];
    
    /* 2023-04-26 PRE 관리번호 184번 문의사항
     * 발굴대상자 종사자 검색시 해당 단위업무의 해당접속한 종사자소속기관의 종사자만 보이도록 수정
     */
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
                
            var cmb3 = app.lookup("cmb3");
            
            // 강 매니저님 요청 사항 20220919 수정  by 송매니저
            if (voInitValue != null && undefined != voInitValue["LINK_UNT_TASKWK_SE_CD"] && null != voInitValue["LINK_UNT_TASKWK_SE_CD"]) {
                cmb3.value = voInitValue["LINK_UNT_TASKWK_SE_CD"];
                cmb3.readOnly = !changeOnly;               
            } else {
//                cmb3.value = "";
//                cmb3.readOnly = false;
            } 
            
            if(voInitValue["LINK_UNT_TASKWK_SE_CD"] =="U14" || voInitValue["LINK_UNT_TASKWK_SE_CD"] == "U15"){
                /* 각종 검색시 단위업무 기본셋팅이 없는경우 메뉴 기준단위업무가 기본적으로 학교밖청소년지원센터로 되도록 변경*/
                cmb3.value = "U03";                
            }            
            if(voInitValue["LINK_UNT_TASKWK_SE_CD"] == null && voInitValue["LINK_UNT_TASKWK_SE_CD"] == ""){
                /* 각종 검색시 단위업무 기본셋팅이 없는경우 메뉴 기준단위업무가 기본적으로 학교밖청소년지원센터로 되도록 변경*/
                cmb3.value = "U03";                
            }  
        }
        util.Control.redraw(app, "grpSearch");
    });
    
    
    if (voInitValue) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    if (
        (dmSearch.getValue("FLNM_ENCPT") == null || dmSearch.getValue("FLNM_ENCPT") == "") &&
        (dmSearch.getValue("UNT_TASKWK_SE_CD") == null || dmSearch.getValue("UNT_TASKWK_SE_CD") == "") &&
        (dmSearch.getValue("INST_NM") == null || dmSearch.getValue("INST_NM") == "") 
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    var sInstNm = app.lookup("dmSearch").getValue("INST_NM");
    
    if(! ValueUtil.isNull(sInstNm)){
        
        if(sInstNm.toString().length < 2){
            util.Msg.alert(app, "기관명은 최소 2자이상 입력을 해주시기 바랍니다.", null, function(){
                
            }, "기관명");
            return false;
        }
        util.Submit.send(app, "subList", function(pbSuccess) {
            if (pbSuccess) {
                        
            }
        });
    }else{
        if (!util.validate(app, "grpSearch")) return false; // 검색조건유효성    
        
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
    var grd1 = e.control;
    //console.log("cellIndex", e.cellIndex);
    //console.log("rowIndex", e.rowIndex);
    grd1.clearAllCheck();
    grd1.setCheckRowIndex(e.rowIndex, true); 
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
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;

    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    //console.log("sels", sels);
    
    if (sels.length != 1) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsAddress = app.lookup("dsAddress");
    
    var row = dsAddress.getRowData(sels[0]);
    
    
    var dmReturn = app.lookup("dmReturn");
    
    dmReturn.build(row)
    
    app.getHost().returnValue = dmReturn;
    
    app.close();
}


/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
	var btnSearch = e.control;
	
    app.lookup("dmSearch").setValue("FLNM_ENCPT", null);
    app.lookup("dmSearch").setValue("INST_NM", null);
    
    app.lookup("dsAddress").clear();
    
    util.Control.redraw(app, "grpSearch");
}
