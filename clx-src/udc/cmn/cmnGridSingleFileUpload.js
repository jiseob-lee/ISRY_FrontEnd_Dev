/************************************************
 * cmnGridSingleFileUpload.js
 * Created at 2023. 01. 27. 오후 6:38:37.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/************************************************
 * 전역 변수 선언
 ************************************************/

// fileIndex의 rowId를 설정합니다.
var mnRowId = 1;
// 파일 객체들이 저장되는 공간입니다.
var moFileStorage = {};

var mbFileOpenBtnClick = false;
var mbFileChange = false;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return app.getAppProperty("value");
};

/**
 * fileIndex 값을 설정합니다.
 * @return rowId
 * */
function newFileIndex() {
	return mnRowId++;
}

function setUploadFileParameter() {

	var host = app.getHostAppInstance();
        
	/**@type cpr.controls.Grid*/
	var vcGrid = app.getHost().getParent();	
	var voDsList = vcGrid.dataSet;
	
	/**@type cpr.protocols.Submission*/
	var voSubSave = host.lookup(app.getAppProperty("saveSubId"));

	var vsKeyColNm = app.getAppProperty("keyColNm");
    var vsFileNoColNm = app.getAppProperty("fileNoColNm");
    
	// Key 값으로 적용될 컬럼명
	util.DataMap.setValue(app, "dmFile", "KEY_COLUMN", vsKeyColNm);
	
	// 파일 ID로 사용될 컬럼명
	util.DataMap.setValue(app, "dmFile", "FILE_NO_COLUMN", vsFileNoColNm);
        
	voSubSave.addParameter("c@"+ vsFileNoColNm, null);

	// UPDATED : 행이 수정된 상태 ,INSERTED : 행이 신규로 추가된 상태
	var selectState = cpr.data.tabledata.RowState.UPDATED | cpr.data.tabledata.RowState.INSERTED;

	// 신규, 수정 상태 값을 갖는 row를 검색하여 row index 배열을 반환합니다.
	var delRowIdxs = voDsList.getRowStatedIndices(selectState);

	for (var i = 0; i < delRowIdxs.length; i++) {
		// rowIndex에 해당하는 row 객체를 반환합니다.
		var row = voDsList.getRow(delRowIdxs[i]);

		// 현재 row의 "fileIndex" 속성값을 반환합니다.
		var fileIndex = row.getAttr("fileIndex");

		if (fileIndex != null) {

			// 컬럼명 "key" 값에 해당하는 값을 반환합니다.
			var keyColVal = row.getValue(vsKeyColNm);
			// fileIndex에 해당하는 파일 객체입니다.
			var file = moFileStorage[fileIndex];

			if (file !== null) {
				// 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
				// 삭제된 파일은 null 값을 전달합니다.
				voSubSave.addFileParameter("f"+app.getAppProperty("fileNoColNm")+"@" + keyColVal, file);
			} else {
				voSubSave.addParameter("f"+app.getAppProperty("fileNoColNm")+"@" + keyColVal, null);

			}
		}
	}

	// 삭제된 행 파일 처리
	var delRowIdxs = voDsList.getRowStatedIndices(cpr.data.tabledata.RowState.DELETED);

	for (var i = 0; i < delRowIdxs.length; i++) {
		// rowIndex에 해당하는 row 객체를 반환합니다.
		var row = voDsList.getRow(delRowIdxs[i]);

		// 컬럼명 "key" 값에 해당하는 값을 반환합니다.
		var keyColVal = row.getValue(vsKeyColNm);

		voSubSave.addParameter("f"+app.getAppProperty("fileNoColNm")+"@" + keyColVal, null);
	}

	voSubSave.addRequestData(app.lookup("dmFile"));

	voSubSave.addEventListenerOnce("submit-success", function(e) {
		mnRowId = 1;
		moFileStorage = {};

		voSubSave.removeRequestData("dmFile");
		voSubSave.removeAllFileParameters();
	});

	// 부모 화면에서 저장동작 처리
}
exports.setUploadFileParameter = setUploadFileParameter;

function bytesToSize(bytes) {
	var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
	if (bytes == 0) return '0 Byte';
	var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
	return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
}

//파일 다운로드 요청을 보낸다.
function doDownFile() {

	var voDsFile = app.lookup("dsFile");

	// 조회를 위한 파일 정보 조회
	util.DataMap.setValue(app, "dmParam", "strAtfino", app.getAppProperty("fileNo"));
	util.DataMap.setValue(app, "dmParam", "strMngSn", "1");
    
	util.Submit.send(app, "subList", function(pbSuccess) {
		if (pbSuccess) {           
			if (voDsFile.getRowCount() < 1) return false;            
            
            var strFilePath = voDsFile.getValue(0, "STRG_COURS_NM") + voDsFile.getValue(0, "STRG_FILE_NM");
            var strFileNm = voDsFile.getValue(0, "REAL_FILE_NM");
            var strFileSz = voDsFile.getValue(0, "FILE_SZ");
    
			util.DataMap.setValue(app, "dmDown", "strFilePath", strFilePath);
			util.DataMap.setValue(app, "dmDown", "strFileNm", strFileNm);
			util.DataMap.setValue(app, "dmDown", "strFileSz", bytesToSize(strFileSz));
           
			util.Submit.send(app, "subCheckExist", function(pbSuccess) {
				if (pbSuccess) {
					util.Submit.send(app, "subDownLoad", function(pbSuccess) {

					});
				}
			});
		}

	});
}

function checkAcceptFile(psFileNm){
    
    //개발자가 허용한 파일 확장자 체크
    var psAcceptFile =  app.getAppProperty("acceptFile");    
    if(ValueUtil.isNull(psAcceptFile)) return true;
    
    psAcceptFile = psAcceptFile.toUpperCase();
    var vbCheck = false;
    
    var arrStr = ValueUtil.split(psFileNm, ".");
    var extStr = arrStr[arrStr.length - 1].toUpperCase();
    
    if(psAcceptFile.indexOf(extStr) != -1){
         vbCheck = true;
    }    
    
    if (!vbCheck) {
        util.Msg.alert(app, "ERR-M007", extStr);
                
        return false;
    }
    
    return true;   
}

/**
 * 첨부파일 항목을 제거합니다.
 */
function removeAllFiles() {

	var vcFld = app.lookup("fld");
	vcFld.value = "";
	vcFld.clear();
}
exports.removeAllFiles = removeAllFiles;

/*
 * "파일선택" 버튼(btnFileSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileSelectClick(e) {
	var btnFileSelect = e.control;

	mbFileOpenBtnClick = true;

	app.lookup("fld").openFileChooser();
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
	var group = e.control;

	var host = app.getHost();
	var voContLot = app.getContainer().getLayout();

	if (host.fieldLabel) {
		app.lookup("fld").fieldLabel = host.fieldLabel;
	}

	// readOnly 동작시 view 설정
	if (host.readOnly) {
		voContLot.setColumnVisible(1, false);
	} else {
		voContLot.setColumnVisible(1, true);
	}
}

/*
 * 파일 인풋에서 before-value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 change를 발생합니다.
 */
function onFldBeforeValueChange(e) {
	var fld = e.control;
	var vsNewFileNm = e.newValue;

	if (!ValueUtil.isNull(vsNewFileNm)) {
		if (!util.File.checkFileExt(app, vsNewFileNm) || !checkAcceptFile(vsNewFileNm)) e.preventDefault();

		var event = new cpr.events.CValueChangeEvent("before-file-change", e);
		var success = app.dispatchEvent(event);

		if (!success) e.preventDefault();
	}
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFldValueChange(e) {
	var fld = e.control;

	// 선택된 파일을 반환합니다.
	var fileObj = fld.file;

	// rowIndex를 반환합니다.
	/**@type cpr.controls.Grid*/
	var vcGrid = app.getHost().getParent();
	var vnRowIdx = vcGrid.getSelectedRowIndex();
	var voDsList = vcGrid.dataSet;
vcGrid.setCellValue(vnRowIdx, 2, fileObj.name);
	// row index의 Row객체를 반환합니다.
	var voRow = voDsList.getRow(vnRowIdx);

	// 현재 row의 "fileIndex" 속성값을 반환합니다.
	var vnFileIdx = voRow.getAttr("fileIndex");
	if (ValueUtil.isNull(vnFileIdx)) {

		// fileIndex 값을 설정합니다.
		vnFileIdx = newFileIndex();

		// "fileIndex"의 속성을 fileIndex 값으로 설정합니다.
		voRow.setAttr("fileIndex", vnFileIdx);
	}

	// 전역변수 fileStorage에 선택된 file 객체를  저장합니다.
	moFileStorage[vnFileIdx] = fileObj;
   
	var event = new cpr.events.CValueChangeEvent("file-change", e);
	app.dispatchEvent(event);

}

/*
 * 파일 인풋에서 clear 이벤트 발생 시 호출.
 * FileInput의 클리어버튼을 클릭하여 값이 Clear될때 발생하는 이벤트
 */
function onFldClear(e) {
	var fld = e.control;

	var event = new cpr.events.CUIEvent("file-clear", e);
	app.dispatchEvent(event);
}

/*
 * 파일 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onFldClick(e) {
	var fld = e.control;

	if (mbFileOpenBtnClick) {
		mbFileOpenBtnClick = false;
		return;
	}

	if (e.target && e.target.className == "cl-fileinput-clear") return;

	if (!ValueUtil.isNull(fld.value)) {

		e.preventDefault();

		if (!app.getAppProperty("useDownload")) return false;

		/**@type cpr.controls.Grid*/
		var vcGrid = app.getHost().getParent();
		var vnRowIdx = vcGrid.getSelectedRowIndex();

		// fileIndex 적용 여부로 업로드 파일인지 확인
		var vnFileIdx = vcGrid.getRow(vnRowIdx).getAttr("fileIndex")

		if (vnFileIdx) {
			util.Msg.alert(app, "저장 후 다운로드 하세요.");
			return false;

		} else {
			doDownFile();
		}
	}

}