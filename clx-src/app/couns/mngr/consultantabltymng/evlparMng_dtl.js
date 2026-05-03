/************************************************
 * @파일명 : evlparMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 12. 오후 7:05:20
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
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
    util.Submit.send(app, "subEvfoMngBassInfo", function(pbSuccess){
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
    
    console.log("voInitValue 000 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subEvfoMngBassInfo", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grp4");
                util.Control.redraw(app, "grd1");
            }
        });
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
//        util.Control.redraw(app, paCtlId);
    }
}



/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}


/*
 * "상세보기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 상세보기_역량관리
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){

    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvfoMngInfoList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_GROUP_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVFO_MNG_SN")
       , EVL_PRVSON       : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_PRVSON")
       , PIVOT_COL        : app.lookup("dsEvfoMngInfoList").getValue(oRow, "PIVOT_COL")
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlAbltyMng_dtl", "평가지 역량관리", 700, 600, function(){
        doList("save");            
    }, initValue);
}


/*
 * "상세보기" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 상세보기_기준관리
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvfoMngInfoList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_GROUP_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVFO_MNG_SN")
       , EVL_PRVSON       : app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVL_PRVSON")
       , PIVOT_COL        : app.lookup("dsEvfoMngInfoList").getValue(oRow, "PIVOT_COL")
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCrtrMng_dtl", "평가지 기준관리", 800, 760, function(){
        doList("save");            
    }, initValue);
    
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCrtrMng_dtl", "평가지 평가기준 관리", 940, 760, function(){
//        
//    });
}


/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 등록버튼
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var initValue = {
        mode:"I"
       , RLVT_YR          : app.lookup("dmEvfoMngBassInfo").getValue("RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dmEvfoMngBassInfo").getValue("EVL_TME_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dmEvfoMngBassInfo").getValue("EVL_GROUP_SE_CD")  
       , EVFO_MNG_SN      : app.lookup("dmEvfoMngBassInfo").getValue("EVFO_MNG_SN")       
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlparMng_reg", "평가지 추가", 440, 300, function(){
        doList("save");     
    }, initValue);
}


/*
 * "복사" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlparMng_copy", "평가지 복사", 650, 200, function(){
        
    });
}

/*
 * "등록" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(e){
    var btnUpdate2 = e.control;
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlparMng_reg", "평가지 추가", 440, 440, function(){
        
    });
}

/*
 * "삭제" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtn5Click(e){
    var btn5 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    console.log("삭제::::::::::::::::" + app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVFO_MNG_SN"));
    
    var dmDelete = app.lookup("dmDelete");    
        dmDelete.setValue("EVFO_MNG_SN", app.lookup("dsEvfoMngInfoList").getValue(oRow, "EVFO_MNG_SN"));    
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsEvfoMngInfoList", oRow);
        
        // 삭제 서브미션 호출
        util.Submit.send(app, "subEvfoMngBassInfoDelete", function(pbSuccess){
            if(pbSuccess){
                doList("save");
            }
        });
        
    });
    
}

/*
 * 사용자 정의 컨트롤에서 complete 이벤트 발생 시 호출.
 * 자료내려받기 완료 후 발생 이벤트
 * 엑셀업로드 버튼 
 */
function onComdrmgsbtnexcelupload1Complete(e){
    
    var comdrmgsbtnexcelupload1 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();    
    var dsEvfoMngInfoList = app.lookup("dsEvfoMngInfoList");
    var dsExcelUpload = app.lookup("dsExcelUpload");
    
    for(var i=0; i<dsEvfoMngInfoList.getRowCount(); i++){
        
        if(dsEvfoMngInfoList.getValue(i, "CHK") == 'true'){
            console.log("CHK 111:::::" +  dsEvfoMngInfoList.getValue(i, "CHK"));   
            
            dsExcelUpload.setValue(i, "PIVOT_COL", dsEvfoMngInfoList.getValue(i, "PIVOT_COL"));
            dsExcelUpload.setValue(i, "EVFO_MNG_SN", dsEvfoMngInfoList.getValue(i, "EVFO_MNG_SN"));
            dsExcelUpload.setValue(i, "CHK", dsEvfoMngInfoList.getValue(i, "CHK"));
        }    
    }
    
//    console.log("dsExcelUpload 000:::::" +  dsExcelUpload.getValue(1, "PIVOT_COL"));
//    console.log("dsExcelUpload 111:::::" +  dsExcelUpload.getValue(1, "EVFO_MNG_SN")); 
//    console.log("dsExcelUpload 222:::::" +  dsExcelUpload.getValue(1, "CHK"));
    
    
    util.Submit.send(app, "subExcelUploadSave", function(pbSuccess) {
        if(pbSuccess) {
            console.log("엑셀업로드 성공 ::::::::::::::: ");
            util.Msg.alert(app, "INF-M000", "엑셀업로드에 성공하였습니다!");
            doList("save");
        }
    });
    
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrd1RowCheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvfoMngInfoList");
    
    grd1.setCheckRowIndex(vnRowIdx, true);
    
    oDsList.setValue(vnRowIdx, " CHK", "true");
    
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrd1RowUncheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvfoMngInfoList");
        
    oDsList.setValue(vnRowIdx, "CHK", "false");   
    
}

/*
 * 사용자 정의 컨트롤에서 btn-click 이벤트 발생 시 호출.
 * 버튼 클릭이벤트
 */
function onComdrmgsbtnexcelupload1BtnClick(e){
    var comdrmgsbtnexcelupload1 = e.control;
    
    var dsEvfoMngInfoList = app.lookup("dsEvfoMngInfoList");
    for(var i=0; i<dsEvfoMngInfoList.getRowCount(); i++){
        console.log("cbx1 9999999:::::" +  app.lookup("cbx1").value);    
        if(app.lookup("cbx1").value != "true"){
            util.Msg.alert(app, "INF-M000", "평가항목을 선택하여 주세요!");
            return;            
        }
    }
}

/*
 * "다운로드" 버튼(btnDwnld)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDwnldClick(e){
    var btnDwnld = e.control;
    
    var exportTitle = '평가지 업로드 양식'
    var dmDownload = app.lookup("dmDownload");
    dmDownload.setValue("exportTitle", exportTitle);
    
    /** @type cpr.controls.Grid */
    var vcGrid = app.lookup("grdExcel");
    
    util.Submit.send(app, "subDownload", function(pbSuccess){
        if(pbSuccess){

            //if(dmDownload.getValue("registeredDownload") != "1"){
                //util.Msg.alert(app, "엑셀 다운로드는 개인정보 보호 대상입니다.\n보안담당자나 시스템 담당자에게\n별도 신청하시기 바랍니다.");
                //return;
            //}

            util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                var dialog = e.control;
                
                if(dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                    // 개인정보가 포함시 권한이 있을 경우
                    //var _app = vcCtrl.getAppInstance();
                    //util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart"));
                    util.Grid.exportData(app, "grdExcel", exportTitle, null, "xlsx");
                }
            }, {
                "smsToken2" : dmDownload.getValue("smsToken2"),
                "exportTitle" : dmDownload.getValue("exportTitle"),
                "vcGrid": vcGrid
            });

            //util.Grid.exportData(app, "grdExcel", exportTitle, null, "xlsx");
        }
    });
}
