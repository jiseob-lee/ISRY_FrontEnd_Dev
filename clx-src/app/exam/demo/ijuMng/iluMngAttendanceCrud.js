/************************************************
 * @파일명 : iluMngAttendanceCrud.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 11. 오후 2:50:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// fileIndex의 rowId를 설정합니다.
var mnRowId = 1;

//파일 객체들이 저장되는 공간입니다.
var moFileStorage = {};

// 저장여부
var isSave = false;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * fileIndex 값을 설정합니다.
 * @return rowId
 * */
function newFileIndex() {
    return "" + (mnRowId++);
}

function doList(psStatus) {
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            // 그리드 컨트롤을 다시 그립니다.
            app.lookup("grdList").redraw();
            
            if (pbSuccess) {
                if (psStatus == "save") {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
            
            // rowId, fileStorage를 초기화합니다.
            mnRowId = 1;
            moFileStorage = {};
        }
    });
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    // initValue가 있을경우 팝업으로 오픈간주
    var voInitValue = app.getHostProperty("initValue");
    var voDmParam = app.lookup("dmParam");
    
    if (voInitValue) {
        var voLayout = app.getContainer().getLayout();
        
        util.Control.setVisible(app, false, ["appheader", "grpSearch"]);
        util.Control.setVisible(app, true, "btnClose");
        
        // 다이얼로그 호출시 margin 속성 적용
        voLayout.topMargin = 15;
        voLayout.bottomMargin = 10;
        voLayout.leftMargin = 20;
        voLayout.rightMargin = 20;
        
        // 전달받은 initValue로 조회일차에 해당하는 데이터 재조회
        voDmParam.build(voInitValue.param)
//        console.log("ATNC_YMD : " + voDmParam.getValue("ATNC_YMD"));
        
    } else {
        app.lookup("dti1").value = moment().format("YYYYMMDD");
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}

/*
 * "출석 일괄적용" 버튼(btnAllAttd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAllAttdClick(e) {
    var btnAllAttd = e.control;
    
    var vsCmbAllAttdVal = app.lookup("cmbAllAttd").value;
    
    if (ValueUtil.isNull(vsCmbAllAttdVal)) return;
    
    var voDsList = app.lookup("dsList");
    var vnRowCnt = voDsList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        voDsList.setValue(i, "ATNC_SE_CD", vsCmbAllAttdVal);
        if (vsCmbAllAttdVal == '01') {
            voDsList.setValue(i, "ATNC_CS_SE_CD", null);
        }
    }
}

/*
 * "사유 일괄적용" 버튼(btnAllReason)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAllReasonClick(e) {
    var btnAllReason = e.control;
    
    var vsCmbAllReasondVal = app.lookup("cmbAllReason").value;
    
    if (ValueUtil.isNull(vsCmbAllReasondVal)) return;
    
    var voDsList = app.lookup("dsList");
    var vnRowCnt = voDsList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        if (voDsList.getValue(i, "ATNC_SE_CD") == '01') continue;
        voDsList.setValue(i, "ATNC_CS_SE_CD", vsCmbAllReasondVal)
    }
}

/*
 * "증빙추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    app.lookup("fit").openFileChooser();
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFit1ValueChange(e) {
    var fit1 = e.control;
    
    // 업로드된 파일을 반환합니다.
    var voFileObj = fit1.file;
    var vcGrdList = app.lookup("grdList");
    
    // 현재 그리드에 편집모드 행의 Index를 반환합니다.
    var vnRowIdx = vcGrdList.getEditRowIndex();
    var voDsList = app.lookup("dsList");
    
    // row index의 Row객체를 반환합니다.
    var voRow = voDsList.getRow(vnRowIdx);
    
    // 현재 row의 "fileIndex" 속성값을 반환합니다.
    var vnFileIndex = voRow.getAttr("fileIndex");
    if (vnFileIndex == null) {
        
        // fileIndex 값을 설정합니다.
        vnFileIndex = newFileIndex();
        
        // "fileIndex"의 속성을 fileIndex 값으로 설정합니다.
        voRow.setAttr("fileIndex", vnFileIndex);
    }
    
    var vsFileInfo = voFileObj.name + "(" + (voFileObj.size / 1000).toFixed(2) + "KB)";
    util.DataSet.setValue(app, "dsList", vnRowIdx, "PRUF_PAPERS", vsFileInfo);
    
    // 전역변수 fileStorage에 선택된 file 객체를  저장합니다.
    moFileStorage[vnFileIndex] = voFileObj;
    
}

/*
 * 사용자 정의 컨트롤에서 file-click 이벤트 발생 시 호출.
 * 클릭 이벤트(파일 다운로드)
 */
function onCmnGridFileInputFileClick(e) {
    var cmnGridFileInput = e.control;
    
    var vsFileVal = cmnGridFileInput.value;
    
    if (ValueUtil.isNull(vsFileVal)) return;
    
    var voDsList = app.lookup("dsList")
    var vcGridList = app.lookup("grdList");
    var voDmCheckFile = app.lookup("dmCheckFile");
    
    var vnRowIdx = vcGridList.getEditRowIndex();
    var voRow = vcGridList.getRow(vnRowIdx);
    
    // 조회된 값의  pk컬럼 값
    var vsPk = voRow.getValue("TRPR_NM");
    
    if (voDsList.isModified()) {
        util.Msg.alert(app, "저장 후 다운로드 가능합니다.");
        return;
    }
    
    // 파일 다운로드 구조는 서버단 완료 후 리펙토링이 필요합니다.
    if (vsPk) {
        voDmCheckFile.setValue("FILE_KEY", vsPk);
        
        util.Submit.send(app, "subCheckFile", function(pbSuccess) {
            if (pbSuccess) {
                
                var hasFile = voDmCheckFile.getValue("HAS_FILE");
                var fileKey = voDmCheckFile.getValue("FILE_KEY");
                if (hasFile == "true") {
                    var subDown = app.lookup("subDownload");
                    subDown.addParameter("prefix", "f@");
                    subDown.addParameter("filekey", fileKey);
                    
                    util.Submit.send(app, "subDownload", function() {
                        subDown.removeAllParameters();
                    });
                }
            }
        });
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    //TODO 저장동작 개발방법 참고
    
    var voDsList = app.lookup("dsList");
    var vcSubSave = app.lookup("subSave");
    
    // UPDATED : 행이 수정된 상태
    // INSERTED : 행이 신규로 추가된 상태
    var selectState = cpr.data.tabledata.RowState.UPDATED | cpr.data.tabledata.RowState.INSERTED;
    
    // 신규, 수정 상태 값을 갖는 row를 검색하여 row index 배열을 반환합니다.
    var vaRowIdxs = voDsList.getRowStatedIndices(selectState);
    var vbReturn = true;
    vaRowIdxs.forEach(function(rowIndex) {
        
        // rowIndex에 해당하는 row index의 객체를 반환합니다.
        var voRow = voDsList.getRow(rowIndex);
        
        // fileIndex에 해당하는 파일 객체입니다.
        var vnFileIndex = voRow.getAttr("fileIndex");
        if (vnFileIndex != null) {
            
            // 컬럼명 "TRPR_NM" 해당하는 값을 반환합니다.
            var TRPR_NM = voRow.getValue("TRPR_NM");
            
            // fileIndex에 해당하는 파일 객체입니다.
            var file = moFileStorage[vnFileIndex];
            if (file != null) {
                // 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
                vcSubSave.addFileParameter("f@" + TRPR_NM, file);
            }
        }
        
        if (voRow.getValue("ATNC_SE_CD") !== '01' && !voRow.getValue("ATNC_CS_SE_CD")) {
            alert("출결사유를 입력해주세요.");
            vbReturn = false;
        }
    });
    
    if (!vbReturn) return false;
    
    // 데이터를 전송합니다. 이미 동일한 서브미션으로 전송 중인 경우 실행되지 않습니다.
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            doList("save");
            
            util.Control.setValue(app, "cmbAllAttd", null);
            util.Control.setValue(app, "cmbAllReason", null);
            util.Control.setEnable(app, false, "grpGrdBtn");
            util.Control.setReadOnly(app, true, "grdList");
            util.Control.setVisible(app, true, "btnRevise");
            util.Control.setVisible(app, false, "btnSave");
        }
    });
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    
    util.Control.setEnable(app, true, "grpGrdBtn");
    util.Control.setReadOnly(app, false, "grdList");
    util.Control.setVisible(app, false, "btnRevise");
    util.Control.setVisible(app, true, "btnSave");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    app.close(isSave);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    util.DataMap.reset(app, "dmParam");
    app.lookup("dti1").value = moment().format("YYYYMMDD");
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    var grdList = app.lookup("grdList");
    var row = grdList.getSelectedRow();
    if (cmb1.value == '01') {
        row.setValue("ATNC_CS_SE_CD", null);
    }
}