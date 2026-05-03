/************************************************
 * @파일명     : rqstCoursPop.js
 * @프로그램명 : 의뢰경로구분 조회 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 18. 오전 10:33:02
 * @수정로그 
 * [일자, 수정자] 내용
 * [2022.05.18 : Kwon.Min.Seo] 최초작성 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
//=================================================================================
// [Function]
//=================================================================================     
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk); /* 필터링*/    

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                
                var vcGrdList = app.lookup("grdList");
                var vsRowCnt  = vcGrdList.getRowCount();
                
                if(vsRowCnt == 0){

                    util.Msg.notify(app, "INF-M000", "조회 할 자료가 없습니다!");
                } else {

                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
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

    // 파라메터 가져오기 
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {
            
            if(voInitValue){
                
                var voDsMap = app.lookup("dmSearch");
                
                var vsLclasSeCd = !ValueUtil.isNull(voInitValue["RCPT_RQST_COURS_LCLAS_SE_CD"]) ? voInitValue["RCPT_RQST_COURS_LCLAS_SE_CD"] : "" ;
                var vsMlsfcSeCd = !ValueUtil.isNull(voInitValue["RCPT_RQST_COURS_MLSFC_SE_CD"]) ? voInitValue["RCPT_RQST_COURS_MLSFC_SE_CD"] : "" ;
                var vsSclasSeCd = !ValueUtil.isNull(voInitValue["RCPT_RQST_COURS_SCLAS_SE_CD"]) ? voInitValue["RCPT_RQST_COURS_SCLAS_SE_CD"] : "" ;
                var vsDtlSeCd   = !ValueUtil.isNull(voInitValue["RCPT_RQST_COURS_SE_CD"])       ? voInitValue["RCPT_RQST_COURS_SE_CD"]       : "" ;
                                 
                voDsMap.setValue("RCPT_RQST_COURS_LCLAS_SE_CD", vsLclasSeCd);    // 접수의뢰경로대분류구분코드   
                voDsMap.setValue("RCPT_RQST_COURS_MLSFC_SE_CD", vsMlsfcSeCd);    // 접수의뢰경로중분류구분코드    
                voDsMap.setValue("RCPT_RQST_COURS_SCLAS_SE_CD", vsSclasSeCd);    // 접수의뢰경로소분류구분코드    
                voDsMap.setValue("RCPT_RQST_COURS_SE_CD"      , vsDtlSeCd);      // 접수의뢰경로구분코드 
                    
                util.Control.redraw(app, "grpSearch");   
            }
            //app.lookup("cmb_CASE_TRPR_TYPE_SE_CD").selectItem(0);
            
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
    
//    // 화면 목록 호출
//    doList();
}

/*
 * "조회" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(/* cpr.events.CUIEvent */ e){
//console.log("rqstCoursPop.onBtnSearchClick.e=[" + e + "]");
    
    var btnSearch = e.control;
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    // 화면 목록 호출
    doList();
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){

    var btnReset = e.control;
    util.DataMap.reset(app,  "dmSearch");
    
//    var voDsMap = app.lookup("dmSearch");
//    voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwkSeCd);
//    util.Control.redraw(app, "grpSearch");
    
//  util.DataSet.clear(app, "dsList");
    app.lookup("dsList").clear();
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    
    var btnClose = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    
    var btnSave = e.control;
    
    var rowIdx        = util.Grid.getIndex(app, "grdList");    // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
//console.log(selectRowData);
    app.close(selectRowData);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbLclasSelectionChange(e){
    var cmbLclas  = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbLclas  = app.lookup("cmb_RCPT_RQST_COURS_LCLAS_SE_CD");
    var vcCmbMlsfc  = app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    var vcCmbSclas  = app.lookup("cmb_RCPT_RQST_COURS_SCLAS_SE_CD");
    var vcCmbDetail = app.lookup("cmb_RCPT_RQST_COURS_SE_CD");
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
    vcCmbMlsfc.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    vcCmbSclas.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    vcCmbDetail.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    
    if (vcCmbMlsfc.getItems().length > 0){
        vcCmbMlsfc.enabled = true;
    }else{
        vcCmbMlsfc.enabled = false;
    }
    vcCmbSclas.enabled = false;
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSclas.putValue("");
    vcCmbDetail.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbMlsfcSelectionChange(e){
    var cmbMlsfc  = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbLclas  = app.lookup("cmb_RCPT_RQST_COURS_LCLAS_SE_CD");
    var vcCmbMlsfc  = app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    var vcCmbSclas  = app.lookup("cmb_RCPT_RQST_COURS_SCLAS_SE_CD");
    var vcCmbDetail = app.lookup("cmb_RCPT_RQST_COURS_SE_CD");

    vcCmbSclas.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "')");
    vcCmbDetail.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "')");
    
    if (vcCmbSclas.getItems().length > 0){
        vcCmbSclas.enabled = true;
    }else{
        vcCmbSclas.enabled = false;
    }
    
    vcCmbDetail.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSclasSelectionChange(e){
    var cmbSclas  = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbLclas  = app.lookup("cmb_RCPT_RQST_COURS_LCLAS_SE_CD");
    var vcCmbMlsfc  = app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    var vcCmbSclas  = app.lookup("cmb_RCPT_RQST_COURS_SCLAS_SE_CD");
    var vcCmbDetail = app.lookup("cmb_RCPT_RQST_COURS_SE_CD");
    
    vcCmbDetail.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "')");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onRcptRqstListRowDblclick(e){
    var rcptRqstList = e.control;
    
    var rowIdx = util.Grid.getIndex(app, "grdList");    // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
    app.close(selectRowData);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    app.lookup("dmSearch").reset();
    
    var vcCmbDSvcLv2 = app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    var vcCmbDSvcLv3 = app.lookup("cmb_RCPT_RQST_COURS_SCLAS_SE_CD");
//    var vcCmbDSvcLv4 = app.lookup("cmb_RCPT_RQST_COURS_SE_CD");
    
    vcCmbDSvcLv2.setFilter("value == ''");
    vcCmbDSvcLv3.setFilter("value == ''");    
//    vcCmbDSvcLv4.setFilter("value == ''");    
    vcCmbDSvcLv2.enabled = false;    
    vcCmbDSvcLv3.enabled = false;    
//    vcCmbDSvcLv4.enabled = false;      

    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);
    
    util.Control.redraw(app, "grpSearch");      
}
