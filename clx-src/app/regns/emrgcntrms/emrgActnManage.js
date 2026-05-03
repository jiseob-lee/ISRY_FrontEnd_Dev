/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-28
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
            //첨부 파일 조회
            app.lookup("cmnsinglefileupload").getFiles();
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param 
 */
function doDtlList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess){
        if(pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;

    // 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        app.lookup("dsList2").addRowData({});
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setVisible(app, false, ["grpActn"]); 
        util.Control.setReadOnly(app, false, "grpData");
        
        util.DataSet.setValue(app, "dsList", 0, "EMRG_CNTRMS_ACTN_NO", ""); //긴급대응사건번호
        
    } else if(psType == "READ"){
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        util.Control.setVisible(app, true, ["grpActn"]); 
        util.Control.setReadOnly(app, true, "grpData");

    } else if(psType == "UPDATE") {
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setVisible(app, true, ["grpActn"]); 
        util.Control.setReadOnly(app, false, "grpData");
    }
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnDtlSave", "btnDtlRevise", "btnDtlDelete");
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    
    app.lookup("dsList").clearData();
    
    if (voInitValue["type"]){
        setCrud(crudType);
    }

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            app.lookup("cmbEmrgLclas").value ="";  //긴급대응사건대분류구분코드
            app.lookup("cmbEmrgMfsfc").value ="";  //긴급대응사건중분류구분코드
            app.lookup("cmbEmrgSclas").value ="";  //긴급대응사건소분류구분코드

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "EMRG_CNTRMS_INCDNT_NO", rowData["EMRG_CNTRMS_INCDNT_NO"]);
                
                doList();
            } else {
                var toDate = moment().format("YYYYMMDD");
            }
            
            util.Control.redraw(app, "grpData");
        
            app.lookup("btnIncdntSearch").focus();
        
        }
    });
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;
    
    setCrud("UPDATE");
    
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    
    doSave();
    
}

/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlDelete = e.control;

    var dsList2 = app.lookup("dsList2");

    if (!ValueUtil.isNull(dsList2.getValue(0, "EMRG_CNTRMS_TRMN_NO"))) {
        util.Msg.alert(app, "긴급대응종료보고가 되어 삭제 할 수 없습니다.");
        return true;
    }

    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grpHeader1");
                //util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
                app.close();
            }
        });
    }); 
    
}


/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    //console.log(app.lookup("dsList").getRowDataRanged());

    app.close();
    
}


/*
 * "사건선택" 버튼(btnIncdntSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIncdntSearchClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnIncdntSearch = e.control;

    var initValue = {
        srchSe : "RPT"
    };
    
    util.Dialog.open(app, "app/regns/common/popup/emrgRptPopup", "긴급사건발생보고 목록", 940, 760, function(e) {
    
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
    
            util.DataSet.setValue(app, "dsList2", 0, "EMRG_CNTRMS_INCDNT_LCLAS_SE_CD", voReturnVal["EMRG_CNTRMS_INCDNT_LCLAS_SE_CD"]); //긴급대응사건대분류구분코드
            util.DataSet.setValue(app, "dsList2", 0, "EMRG_CNTRMS_INCDNT_MLSFC_SE_CD", voReturnVal["EMRG_CNTRMS_INCDNT_MLSFC_SE_CD"]); //긴급대응사건중분류구분코드
            util.DataSet.setValue(app, "dsList2", 0, "EMRG_CNTRMS_INCDNT_SCLAS_SE_CD", voReturnVal["EMRG_CNTRMS_INCDNT_SCLAS_SE_CD"]); //긴급대응사건소분류구분코드

            util.DataSet.setValue(app, "dsList2", 0, "INCDNT_TTL_NM", voReturnVal["INCDNT_TTL_NM"]); //사건제목명
            util.DataSet.setValue(app, "dsList2", 0, "INCDNT_OCRN_YMD", voReturnVal["INCDNT_OCRN_YMD"]); //사건발생일자
            util.DataSet.setValue(app, "dsList2", 0, "OCRN_RPT_YMD", voReturnVal["OCRN_RPT_YMD"]); //발생보고일자
            
            util.DataSet.setValue(app, "dsList2", 0, "INCDNT_CN", voReturnVal["INCDNT_CN"]); //사건내용
            util.DataSet.setValue(app, "dsList2", 0, "INCDNT_RELATA_SCALE_CN", voReturnVal["INCDNT_RELATA_SCALE_CN"]); //사건관련규모내용

            util.DataSet.setValue(app, "dsList2", 0, "PIC_NM", voReturnVal["PIC_NM"]); //담당자
            util.DataSet.setValue(app, "dsList2", 0, "MBL_TELNO", voReturnVal["MBL_TELNO"]); //휴대전화번호
            util.DataSet.setValue(app, "dsList2", 0, "WRD_TELNO", voReturnVal["WRD_TELNO"]); //전화번호

            util.DataSet.setValue(app, "dsList2", 0, "EML_ADDR", voReturnVal["EML_ADDR"]); //이메일
            util.DataSet.setValue(app, "dsList2", 0, "CTPV_NM", voReturnVal["CTPV_NM"]); //시도명
            util.DataSet.setValue(app, "dsList2", 0, "SGG_NM", voReturnVal["SGG_NM"]); //시군구명
            
            util.DataSet.setValue(app, "dsList2", 0, "ATFINO", voReturnVal["ATFINO"]); //첨부화일번호
            
            util.DataSet.setValue(app, "dsList2", 0, "EMRG_CNTRMS_INCDNT_NO", voReturnVal["EMRG_CNTRMS_INCDNT_NO"]); //긴급대응사건번호
            
            util.DataMap.setValue(app, "dmListParam", "EMRG_CNTRMS_INCDNT_NO", voReturnVal["EMRG_CNTRMS_INCDNT_NO"]);
            
            doDtlList();
            
            app.lookup("cmnsinglefileupload").getFiles();
            
            util.Control.redraw(app, "grpData");
        }
    }, initValue);
    
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn = e.control;
    
    var grdList2 = app.lookup("grdList");
    var selectedRow = grdList2.getSelectedRow().getIndex();
    
    var dsList = app.lookup("dsList");
    var dsList2 = app.lookup("dsList2");
    
    dsList.setValue(selectedRow, "EMRG_CNTRMS_INCDNT_NO", dsList2.getValue(0, "EMRG_CNTRMS_INCDNT_NO"));

    util.Control.setVisible(app, true, ["grpActn"]); //
    
}

