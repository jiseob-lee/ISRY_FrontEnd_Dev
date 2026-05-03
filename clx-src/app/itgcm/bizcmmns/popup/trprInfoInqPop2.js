/************************************************
 * @파일명 : trprInfoInqListPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 11. 14. 오후 4:29:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth     = moment(vdTodayDate).format("YYYYMM");                   // 당월
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)

var userId         = util.Auth.getUserInfo(app, "USER_ID");  // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM");  // 사용자명
var enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm         = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo         = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
var sWrdTelNo      = ( util.Auth.getUserInfo(app, "WRD_TELNO")||'' ).split("-").join("");
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk      = ( util.Auth.getUserInfo(app, "UNT_TASKWK") || "").split("-").join("");       // 단위업무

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

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    // 단위업무구분 추가
//    var dsCodeParam = app.lookup("dsCommParam");
//    for (var idx = 0; idx < dsCodeParam.getRowCount(); idx++){
//        dsCodeParam.setValue(idx, "UNT_TASKWK_SE_CD", untTaskwk);
//    }
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpSearch", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpSearch", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }  
            
            /* 2023-07-24 바로조회되지 않도록 변경*/
//            doList();              
//            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    util.Control.redraw(app, "grpSearch"); 
         
    // 화면 목록 호출
    doList();
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    fn_callCommCd();
    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        // 단위업무구분코드 
        util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD"    , untTaskwk);
        
        // 등록시작일자
        util.DataMap.setValue(app, "dmSearch", "REG_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
        util.DataMap.setValue(app, "dmSearch", "REG_END_YMD" , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        util.Control.redraw(app, "grpData");
    }
    
    // 팝업 오픈시 포커스 대상자명
    util.Control.setFocus(app, "ipb_TRPR_NM");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e){
    var comBtnSearch2 = e.control;
    
    search();    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    var comBtnSearch2 = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    
    // 등록일자
    util.DataMap.setValue(app, "dmSearch", "REG_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "REG_END_YMD" , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD" , untTaskwk);
    // 리로드
    util.Control.redraw(app, "grpSearch");       
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;

    var rowIndex   = grdList.getSelectedRowIndex();
    
    if(rowIndex == -1) {
        util.Msg.alert(app, "대상자가 선택되지 않았습니다.", null, function(){
            
        }, "대상자정보 선택");
        return false;
    }    
    
    var retRowData = {};
    var dsTrprInfo = app.lookup("dsTrprInfo");
    var rowData = dsTrprInfo.getRowData(rowIndex);
    
    app.close(rowData);
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    var btnSelect = e.control;
    
    var grdList = app.lookup("grdList");
    var rowIndex   = grdList.getSelectedRowIndex();
    
    if(rowIndex == -1) {
        util.Msg.alert(app, "대상자가 선택되지 않았습니다.", null, function(){
            
        }, "대상자정보 선택");
        return false;
    }
    
    var dsTrprInfo = app.lookup("dsTrprInfo");
    var rowData = dsTrprInfo.getRowData(rowIndex);
    
    app.close(rowData);    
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
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_UNT_TASKWK_SE_CDSelectionChange(e){
    var cmb_UNT_TASKWK_SE_CD = e.control;
    
    if(cmb_UNT_TASKWK_SE_CD.value == ""){
        app.lookup("dmSearch").setValue("UNIT_CODE", "ALL");
        app.lookup("dmSearch").setValue("ALL_UNIT_TASKWK", untTaskwk);
    }else if(cmb_UNT_TASKWK_SE_CD.value == untTaskwk){
        app.lookup("dmSearch").setValue("UNIT_CODE", "SAME");
        app.lookup("dmSearch").setValue("ALL_UNIT_TASKWK", null);
    }else{
        app.lookup("dmSearch").setValue("UNIT_CODE", "DIFF");
        app.lookup("dmSearch").setValue("ALL_UNIT_TASKWK", null);
    }
}
