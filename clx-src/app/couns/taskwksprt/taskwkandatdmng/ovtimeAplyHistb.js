/************************************************
 * @파일명 : ovtimeAplyHistb.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 14. 오후 9:23:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var aplyHstrYN = "N"; 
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
            
            console.log("baseInfo: ", app.lookup("dmBaseInfo").getDatas());
            
            var grdList = app.lookup("grdList");
            
            // 선택된 그리드 제거
            grdList.clearSelection(false);
            
            // 그리드 로우 데이터 조회
            var gridRowDatas = Grid_GetRowDataList(app, "grdList");
            console.log("gridRowDatas: ", gridRowDatas);
            
            gridRowDatas.forEach(function(element, idx){
                var tmpRowData = element;
                if (tmpRowData["APLY_YN"] == "Y") {
                    grdList.selectRows(idx);
                    
                    grdList.focusCell(idx, 0);
                    grdList.moveToCell(idx, 0);
                    grdList.setRowState(idx, cpr.data.tabledata.RowState.UPDATED);
                    
                    app.focus("grdList");
                }
            });
//            for (var idx in gridRowDatas) {
//                var tmpRowData = gridRowDatas[idx];
//                if (tmpRowData["APLY_YN"] == "Y") {
//                    //grdList.clearSelection(false);
//                    grdList.selectRows(idx);
//                    
//                    grdList.focusCell(idx, 0);
//                    grdList.moveToCell(idx, 0);
//                    grdList.setRowState(idx, cpr.data.tabledata.RowState.UPDATED);
//                    
//                    app.focus("grdList");
//                }
//            }
            console.log("getSelectedRow: ", grdList.getSelectedRow());
            
            // 시간외 신청 이력 여부 - 2023.06.27 추가
            var dsList = app.lookup("dsList").getRowDataRanged();
            
            dsList.some(function(each){
                if (each.OVTIME_WORK_YMD != null && each.OVTIME_WORK_YMD != "") {
                    aplyHstrYN = "Y";
                }
            });
            
            // 신청버튼 활성화 여부 설정
            var gridSelIdx = util.Grid.getIndex(app, "grdList");
            console.log("gridSelIdx=" + gridSelIdx);
            
            var btnSaveEnable = (gridRowDatas.length > 0 && gridSelIdx > -1);
            
            app.lookup("btnSave").enabled = btnSaveEnable;
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            //doList("save");
            
            function confirm_callback() {
                var dmReturn = app.lookup("dmReturn");
                dmReturn.setValue("OVRTIME_WORK_HR", app.lookup("dmOvtimeAplyHistb").getValue("OVRTIME_WORK_HR"));
                
                app.getHost().returnValue = dmReturn;
                app.close();
            }
            
            var subSave = app.lookup("subSave");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subSave.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "완료되었습니다.";
            }
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, confirm_callback);
        }
    });
}

/**
 * 그리드 로우 데이터 목록 반환 
 * 
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {#grid} psGridId 그리드 ID
 * @return {cpr.data.RowConfigInfo[]}   
 */
function Grid_GetRowDataList(app, psGridId) {
    var retArr = new Array();
    /** @type cpr.controls.Grid */
    var vcGrid = app.lookup(psGridId);
    if (vcGrid) {
        var rowTotalCnt = vcGrid.getRowCount();
        for (var i = 0; i < rowTotalCnt; i++) {
            var tmpRow = vcGrid.getDataRow(i);
            retArr.push(tmpRow.getRowData());
        }
    }
    return retArr;
}

/**
 * 체크박스 (시간외근무신청) change event handler
 * 
 * @param {String} psGridId 그리드 ID
 * @param {boolean} rowChecked 그리드 로우 check 여부
 */
function onCheckBoxChanged(psGridId, rowChecked) {
    if (rowChecked == undefined) rowChecked = false;
    
    var objGrd = app.lookup(psGridId);
    
    var selectedRow = util.Grid.getDataRow(app, psGridId);
    console.log("onCheckBoxChanged: selectedRow.Index => ", selectedRow.getIndex());
    
    var rowCnt = util.Grid.getRowCount(app, "grdList");
    
    for (var i = 0; i < rowCnt; i++) {
        var tmpRow = objGrd.getDataRow(i);
        if (selectedRow.getIndex() != tmpRow.getIndex()) {
            console.log("onCheckBoxChanged: clear checkbox. (idx=" + tmpRow.getIndex() + ")");
            tmpRow.setValue("APLY_YN", "N");
            objGrd.setCheckRowIndex(i, false);
        } else {
            selectedRow.setValue("APLY_YN", rowChecked ? "Y" : "N");
        }
    }
    
    var voRowData = selectedRow.getRowData();
    console.log("onCheckBoxChanged: ", voRowData);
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
    console.log("ovtimeAplyHistb voInitValue : ", voInitValue);
    
    if(voInitValue){
        app.lookup("dmSearch").setValue("INDEX_SN", voInitValue["INDEX_SN"]);
        app.lookup("dmSearch").setValue("CNSLTNT_ID", voInitValue["CNSLTNT_ID"]);
        app.lookup("dmSearch").setValue("WORK_YMD", voInitValue["WORK_YMD"]);
        
        doList();
    }
}

/*
 * "신청" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var selectedRow = util.Grid.getDataRow(app, "grdList");
    if (selectedRow) {
        var dmOvtimeAplyHistb = app.lookup("dmOvtimeAplyHistb");
        
        // 선택된 그리드 로우 값 설정
        var voRowData = selectedRow.getRowData();
        dmOvtimeAplyHistb.build(voRowData);    
        
        // 시간외근무일자 설정
        var tmpOvtimeWorkYmd = dmOvtimeAplyHistb.getValue("OVTIME_WORK_YMD");
        var ovtimeWorkYmd = ValueUtil.fixNull(tmpOvtimeWorkYmd);
        var aplyYn = dmOvtimeAplyHistb.getValue("APLY_YN");
        
        var msg = "";
        if (ovtimeWorkYmd == "") {  // 신규
            ovtimeWorkYmd = app.lookup("dmSearch").getValue("WORK_YMD");
            msg = "시간외 근무신청을 하시겠습니까?";
        } else {    // 수정
            if (aplyYn == "Y") {
                msg = "시간외 근무신청을 하시겠습니까?";
            } else {
                ovtimeWorkYmd = "";
                msg = "시간외 근무신청을 취소하시겠습니까?";
            }
        }
        
        dmOvtimeAplyHistb.setValue("OVTIME_WORK_YMD", ovtimeWorkYmd);
        console.log("onBtnSaveClick: ", dmOvtimeAplyHistb.getDatas());
        
        // 시간외 근무신청 처리
        util.Msg.confirm(app, msg, null, doSave);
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
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    
    var grdList = e.control;
    
    var selectedRow = grdList.getSelectedRow();
    app.lookup("btnSave").enabled = (selectedRow != null);

    if (selectedRow) {
        console.log("onGrdListSelectionChange: ", selectedRow.getRowData());
        //var rowIndex = selectedRow.getIndex();
        //console.log("onGrdListSelectionChange: rowIndex => " + rowIndex);
        //grdList.setCheckRowIndex(rowIndex, true);
        
        // 선택된 그리드 로우 값 설정
        var dmOvtimeAplyHistb = app.lookup("dmOvtimeAplyHistb");
        var voRowData = selectedRow.getRowData();
        dmOvtimeAplyHistb.build(voRowData);
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    console.log("onGrdListCellClick");
    var grdList = e.control;
    
    var selectedRow = grdList.getSelectedRow();
    if (selectedRow) {
        var rowIndex = selectedRow.getIndex();
    
        //onCheckBoxChanged("grdList", rowChecked);    
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxAplyValueChange(e){
    var cbxAply = e.control;
    
    console.log("onCbxAplyValueChange: ", cbxAply.value);
    
    var objGrd = app.lookup("grdList");
    var rowCnt = util.Grid.getRowCount(app, "grdList");
    var selectedRow = util.Grid.getDataRow(app, "grdList");
    if (rowCnt > 0 && selectedRow != null) {
        console.log("onCbxAplyValueChange: rowCnt :: ", rowCnt);
        console.log("onCbxAplyValueChange: rowData :: ", selectedRow.getRowData());
    }
    
    console.log("onCbxAplyValueChange: getSelectedIndices =>", objGrd.getSelectedIndices());
    
    for (var i = 0; i < rowCnt; i++) {
        var tmpRow = objGrd.getDataRow(i);
        if (selectedRow.getIndex() != tmpRow.getIndex()) {
            console.log("onCbxAplyValueChange: clear checkbox. (idx=" + tmpRow.getIndex() + ")");
            tmpRow.setValue("APLY_YN", "N");
            // GridRow 선택해체
            tmpRow.setState(cpr.data.tabledata.RowState.UNCHANGED);
        }
    }
    
    // 선택된 Row의 시간외근무일자가 존재하고 체크박스 해체시 신청취소 처리
    var ovtTimeWorkYmd = selectedRow.getRowData()["OVTIME_WORK_YMD"];
    console.log("onCbxAplyValueChange: ovtTimeWorkYmd =>", ovtTimeWorkYmd);
    //var selectAplyYn = app.lookup("dmOvtimeAplyHistb").getValue("APLY_YN");
    
    // 2023.06.27 추가
    if (aplyHstrYN == "Y") {
        if (cbxAply.value == "Y") {
            //app.lookup("btnSave").enabled = false;
            app.lookup("btnSave").text = "신청";
        } else {
            //app.lookup("btnSave").enabled = true;
            app.lookup("btnSave").text = "신청취소";
        }
    } else {
        if (cbxAply.value == "Y") {
            app.lookup("btnSave").enabled = true;
        } else {
            app.lookup("btnSave").enabled = false;
        }
    }
    /*
    2023.06.27 주석 처리 
    if (ovtTimeWorkYmd == "") {
        app.lookup("btnSave").text = "신청";
        if (cbxAply.value == "Y") {
            app.lookup("btnSave").enabled = true;
        } else {
            app.lookup("btnSave").enabled = false;
        }
    } else {
        if (cbxAply.value == "Y") {
            //app.lookup("btnSave").enabled = false;
            app.lookup("btnSave").text = "신청";
        } else {
            //app.lookup("btnSave").enabled = true;
            app.lookup("btnSave").text = "신청취소";
        }
    }
    */
}
