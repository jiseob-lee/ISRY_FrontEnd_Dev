/************************************************
 * @파일명 : mnthngSchdl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 4. 8. 오후 1:55:17
 * @수정로그 : 
 * [일자, 수정자] 내용
 *- 수정 : 2022. 6. 13. Cha.Yoon.Hee 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    var dmSearch = app.lookup("dmSearch");
    
	app.lookup("grdList").resetGrid();
	util.DataSet.clear(app, 'dsListCnslt');
	util.DataSet.clear(app, 'dsListOutreach');
	
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess) {
		
		if (pbSuccess) {
			if (psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			if(dmSearch.getValue('DEPT_CD')=='325'){
				drawHeaderColAuto2();
			}else{
				drawHeaderColAuto1();
			}
			
			app.lookup("counsworkscheduler1").colYearMonth = dmSearch.getValue("CRTR_YM");
			util.Control.redraw(app, 'counsworkscheduler1');
		}
	});
}

/**
 * 데이터 저장
 */
function doSave() {
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
	var dmSearch = app.lookup("dmSearch");
	var dsDeptCd = app.lookup("dsSearchCombo");
	var vcDeptCombo = app.lookup("cmbOgdpInstNo");
	var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
		    // 
			dmSearch.setValue('GB', '01');
			
//			console.log("일치하는 Row수 ::: " + dsDeptCd.getConditionalRowCount('DEPT_CD == ' + userDeptCd));
			if (dsDeptCd.getConditionalRowCount('DEPT_CD == ' + userDeptCd) > 0) {
			    dmSearch.setValue("DEPT_CD", userDeptCd);
			} else {
			    vcDeptCombo.selectItem(0);
			} 
			
			var isAdmin = dmSearch.getValue('IS_ADMIN');
			var loginDeptCd = dmSearch.getValue('DEPT_CD');
			console.log("AMDIN: " +isAdmin+" , deptCd : "+loginDeptCd);
			
			if (isAdmin == 'Y') {
				// 부서 조건검색
				app.lookup("grp6").getLayout().setColumnVisible(1, true);
				// 다운로드 버튼 & 일괄생성 버튼
				util.Control.setVisible(app, true, ['btn2', 'btnDownload']);
				//달력등록 아이콘 (연필)
				app.lookup('counsworkscheduler1').showInsertButton = true;
			} else {
				app.lookup("grp6").getLayout().setColumnVisible(1, false);
				
				util.Control.setVisible(app, false, ['btn2', 'btnDownload']);
				
				app.lookup('counsworkscheduler1').showInsertButton = false;
			}
			
			dmSearch.setValue("CRTR_YM", moment().format("YYYYMM"));
			util.Control.redraw(app, 'grpSearch');
			
			doList();
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
	
	console.log(app.lookup("dmSearch").getValue("CRTR_YM"));
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
	
	var dmSearch = app.lookup("dmSearch");
	var dsDeptCd = app.lookup("dsSearchCombo");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
    dmSearch.setValue('GB', '01');
//    console.log("일치하는 Row수 ::: " + dsDeptCd.getConditionalRowCount('DEPT_CD == ' + userDeptCd));
    if (dsDeptCd.getConditionalRowCount('DEPT_CD == ' + userDeptCd) > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        dmSearch.setValue("DEPT_CD", "324");
    }	
	dmSearch.setValue("CRTR_YM", moment().format("YYYYMM"));
	
	util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 day-click 이벤트 발생 시 호출.
 * 날짜버튼 클릭 이벤트(날짜 컨텐츠 우측 상단, 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1DayClick(e) {
	var counsworkscheduler1 = e.control;
	var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
	var param = {
		date: e.userData.date,
		deptCd: searchDeptCd
	};
	
	util.Dialog.open(app, "app/couns/taskwkschmng/schprecon/ymdSchdlExmpl", "월간 일정 상세", 600, 600, function(e) {
		/**@type cpr.controls.Dialog*/
		var dialog = e.control;
		
		if (dialog.returnValue) { //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
			doList();
		}
	}, param);
}

/*
 * 사용자 정의 컨트롤에서 insert-click 이벤트 발생 시 호출.
 * 등록버튼 클릭 이벤트(날짜 컨텐츠 좌측 상단, 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1InsertClick(e) {
	var counsworkscheduler1 = e.control;
	var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
	var param = {
		date: e.userData.date,
		deptCd: searchDeptCd
	};
	var IsOutRch = Number(searchDeptCd) == 325; // Number(app.lookup('dmSearch').getValue('DEPT_CD'))==325 // 아웃리치 : 325
	if (!IsOutRch) {
		util.Dialog.open(app, "app/couns/taskwkschmng/schprecon/dscsnSchdlReg", "월간 일정 등록", 850, 600, function(e) {
			/**@type cpr.controls.Dialog*/
			var dialog = e.control;
			
			if (dialog.returnValue) { //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
				doList();
			}
		}, param);
	} else {
		util.Dialog.open(app, "app/couns/taskwkschmng/schprecon/dscsnSchdlReg_out", "월간 일정 등록(아웃리치)", 850, 600, function(e) {
			/**@type cpr.controls.Dialog*/
			var dialog = e.control;
            var returnValue = dialog.returnValue;
            
			//팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
			if (!ValueUtil.isNull(returnValue)) {
                console.log("returnValue : ", returnValue);
                var eventType = returnValue.type;
                if (ValueUtil.isNull(eventType)) return;
                
                if (eventType == "reload") {
                    doList();
                }
            }
		}, param);
		
	}
	
}

/*
 * 사용자 정의 컨트롤에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭 이벤트(상담사, 상담시간 , 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1ItemClick(e) {
	var counsworkscheduler1 = e.control;
	e.userData.itemData.IS_ADMIN = app.lookup('dmSearch').getValue('IS_ADMIN');
	var param = e.userData;
	
	util.Dialog.open(app, "app/couns/taskwkschmng/schprecon/mnthngSchdl_dtl_pop", "월간 일정 상세", 940, 300, function(/* cpr.events.CUIEvent */ e) {
	    
		/**@type cpr.controls.Dialog*/
		var dialog = e.control;
		var returnValue = dialog.returnValue;
//		var eventType = returnValue["type"];
		
		if (returnValue == null) {
		    doList();
		}
		
	}, param);
}

/*
 * "다운로드" 버튼(btnDownload)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDownloadClick(e) {
	var btnDownload = e.control;
	
	//var vcCtrl = mcCtrl; dsList?
	//var vcCtrl = app.lookup('dsListCnslt');
	
    /** @type cpr.controls.Grid */
    var vcGrid = app.lookup("grdList");
    
	//var exportTitle = !ValueUtil.isNull(app.getAppProperty("exportExcelTitle")) ? app.getAppProperty("exportExcelTitle") : app.lookup("optTilte").value;
	var selectedDept = app.lookup("cmbOgdpInstNo").value;
	console.log("선택된 부서코드 ::: " + selectedDept);
	
	var exportTitle = '';
	var writeDownloadReason = app.lookup("comGridTitle").writeDownloadReason;
	
	console.log("writeDownloadReason ::: " + writeDownloadReason);
	
	if (selectedDept == "324") {
	    
	    exportTitle = '월별 일정관리 사이버상담';
	    
	} else if (selectedDept == "325") {
	    
	    exportTitle = '월별 일정관리 사이버아웃리치';
	    
	} else if (selectedDept == "326") {
	    
	    exportTitle = '월별 일정관리 모바일상담';
	    
	} else {
	    
	    util.Msg.alert(app, "존재하지 않는 부서코드입니다.\n부서코드를 다시 선택해주세요.", null, null, "안내");
	    
	}
	
	var dmDownload = app.lookup("dmDownload");
	dmDownload.setValue("exportTitle", exportTitle);
	dmDownload.setValue("writeDownloadReason", writeDownloadReason);
	
	util.Submit.send(app, "subDownload", function(pbSuccess) {
		if (pbSuccess) {
			
			//if (dmDownload.getValue("registeredDownload") != "1") {
                //util.Msg.alert(app, "엑셀 다운로드는 개인정보 보호 대상입니다.\n보안담당자나 시스템 담당자에게\n별도 신청하시기 바랍니다.");
                //return;
            //}
            
            util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                var dialog = e.control;
                
                if(dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                    // 개인정보가 포함시 권한이 있을 경우
                    //var _app = vcCtrl.getAppInstance();
                    //util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart"));
                    util.Grid.exportData(app, "grdList", exportTitle, null, "xlsx"); 
                }
            }, {
                "smsToken2" : dmDownload.getValue("smsToken2"),
                "exportTitle" : dmDownload.getValue("exportTitle"),
                "vcGrid": vcGrid
            });
            
			//util.Grid.exportData(app, "grdList", exportTitle, null, "xlsx");
		}
	});
	
}


function checkTimes(param) {
	//스케쥴이 잡혀있으면 true 반환 otherwise false.
	var ret = true;
	if (param.TIME0 == '' && param.TIME1 == '' && param.TIME2 == '' &&
		param.TIME3 == '' && param.TIME4 == '' && param.TIME5 == '' &&
		param.TIME6 == ''
	) {
		ret = false;
	} else {
		ret = true;
	}
	
	return ret;
}

/*
 * "일괄생성(사이버상담)" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	alert("onBtn1Click");
	app.lookup("fileinput1").openFileChooser();
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFileinput1ValueChange(e){
	var fileinput1 = e.control;
	alert("onFileinput1ValueChange");
    // 선택된 파일을 반환합니다.
    var fileObj = fileinput1.file;
    if (fileObj == null) {
        util.Msg.alert(app, "선택된 파일이 없습니다.");
        return;
    }
    
    var submit = app.lookup("subUpload");
    // 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
    submit.addFileParameter("F_EXCEL", fileObj);
    util.Submit.send(app, submit.id, function(pbSuccess) {
        if (pbSuccess) {
            var dsList = app.lookup('dsListCnslt');
            dsList.clear();
            var uploadExcel = app.lookup('dsExcel');
            var ExcelData = uploadExcel.getRowDataRanged(); 
            var colCount = uploadExcel.getColumnCount();
            for(var i = 0 ; i < ExcelData.length ; i++){
            	var arrStringfyJson = JSON.stringify(ExcelData[i]).split(',');
            	dsList.insertRow(i);
				for(var j = 0 ; j < colCount ; j++){
					arrStringfyJson[j] = arrStringfyJson[j].replace(/"/gi,'').replace(/'/gi,'').replace(/{/gi, '').replace(/}/gi, '');
					
					for(var k=0 ; k < colCount ; k++){
						var cell = 'cell'+k;
						if(arrStringfyJson[j].indexOf(cell)){
							var tempVal = arrStringfyJson[j].split(':')[1].replace(/"/gi,'');
							var tempKey = arrStringfyJson[j].split(':')[0].replace(/"/gi,'');
							
							switch(tempKey){
								case 'cell0' :
									dsList.setValue(i, 'CNSLTNT_ID', tempVal);
									break;
								case 'cell1' :
									dsList.setValue(i, 'CNSLTNT_NM', tempVal);
									break;
								case 'cell2' :
									dsList.setValue(i, 'WORK_YMD', tempVal);
									break;
								case 'cell3' :
									dsList.setValue(i, 'TIME0', tempVal);
									break;
								case 'cell4' :
									dsList.setValue(i, 'TIME1', tempVal);
									break;
								case 'cell5' :
									dsList.setValue(i, 'TIME2', tempVal);
									break;
								case 'cell6' :
									dsList.setValue(i, 'TIME3', tempVal);
									break;
								case 'cell7' :
									dsList.setValue(i, 'TIME4', tempVal);
									break;
								case 'cell8' :
									dsList.setValue(i, 'TIME5', tempVal);
									break;
								case 'cell9' :
									dsList.setValue(i, 'TIME6', tempVal);
									break;
								default :
									break;
							}
						}
					}
            	}
            	
            }
            //console.log('dsList Data : ',dsList.getRowDataRanged());
            //dsList.build(dsList.getRowDataRanged());
            var arrDsList = dsList.getRowDataRanged();
			var arrColNames = dsList.getColumnNames();
			var filterArrDsList = [];
			for (var i in arrDsList) {
				if (checkTimes(arrDsList[i])) {
					//console.log(arrDsList[i]);
					filterArrDsList.push(arrDsList[i]);
				}
			}
			dsList.clear();
			for (var j in filterArrDsList) {
				dsList.addRowData(filterArrDsList[j]);
			}
            doSave();
        }
    });
    
}

/*
 * "일괄생성(아웃)" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	app.lookup("fileinput2").openFileChooser();
}

function drawHeaderColAuto1(){
	var dsTimes = app.lookup('dsTimes');
	var arrDsTimes = dsTimes.getRowDataRanged();
	var dsListCnslt = app.lookup('dsListCnslt');
	var arrDsListCnslt = dsListCnslt.getRowDataRanged();
	var vcGrid = app.lookup("grdList");
	vcGrid.resetGrid();
	
	//console.log(arrDsTimes.length);
	for(var idx = 0 ; idx < arrDsTimes.length ; idx++){
		//console.log(idx);
		vcGrid.addColumn({
			columnLayout: [{
				width: "100px"
			}],
			header : [{
				constraint: {
					rowIndex : 0,
					colIndex : 4+idx
				},
				configurator: function(cell){
					cell.text = arrDsTimes[idx].PERIODS;
				}
			}],
			detail: [{
				constraint: {
					rowIndex : 0,
					colIndex : 4+idx
				},
				configurator: function(cell){
					cell.columnName = 'TIME'+idx;
				}
			}]
		});
		
	}
	
	
}

function drawHeaderColAuto2(){
	var dsTimes = app.lookup('dsTimes');
	var arrDsTimes = dsTimes.getRowDataRanged();
	var dsListCnslt = app.lookup('dsListCnslt');
	var arrDsListCnslt = dsListCnslt.getRowDataRanged();
	var vcGrid = app.lookup("grdList");
	vcGrid.resetGrid();
	var lenOutReach = arrDsTimes.length*2;
	var index = 0;
	for(var idx = 0 ; idx < lenOutReach ; idx++){
		vcGrid.addColumn({
			columnLayout: [{
				width: "100px"
			}],
			header : [{
				constraint: {
					rowIndex : 0,
					colIndex : 4+idx
				},
				configurator: function(cell){
					
					if(idx % 2 == 0 && idx != 0) index++;
					
					var time = arrDsTimes[index].PERIODS.split('~');
					var startTime,endTime;
					startTime = Number(time[0].trim().substr(0,2));
					endTime = Number(time[1].trim().substr(0,2));
					var diffHour = Math.abs(endTime - startTime);
					var beforeTime = '';
					var afterTime = '';
					startTime = startTime == 0 ? '00':startTime+'';
					endTime = endTime == 0 ? '00':endTime+''; 
					if(diffHour%4 == 0){
						var tempStime = (Number(startTime)+2)<10?'0'+(Number(startTime)+2) : (Number(startTime)+2);
						beforeTime = time[0].trim() + '~' + time[0].trim().replace(startTime,tempStime+'');
						afterTime =  time[0].trim().replace(startTime,tempStime+'') + '~' + time[1].trim();
					}
					
					if(idx % 2 ==0)
						cell.text = beforeTime;
					else
						cell.text = afterTime;
				}
			}],
			detail: [{
				constraint: {
					rowIndex : 0,
					colIndex : 4+idx
				},
				configurator: function(cell){
					cell.columnName = 'TIME'+idx;
				}
			}]
		});
		
	}
	
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFileinput2ValueChange(e){
	var fileinput2 = e.control;
	
	//alert("onFileinput2ValueChange");
    // 선택된 파일을 반환합니다.
    var fileObj = fileinput2.file;
    if (fileObj == null) {
        util.Msg.alert(app, "선택된 파일이 없습니다.");
        return;
    }
    
    var submit = app.lookup("subUpload");
    // 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
    submit.addFileParameter("F_EXCEL", fileObj);
    util.Submit.send(app, submit.id, function(pbSuccess) {
        if (pbSuccess) {
            var dsList = app.lookup('dsListCnslt');
            dsList.clear();
            var uploadExcel = app.lookup('dsExcel');
            var ExcelData = uploadExcel.getRowDataRanged();
            var colCount = uploadExcel.getColumnCount();
            for(var i = 0 ; i < ExcelData.length ; i++){
            	var arrStringfyJson = JSON.stringify(ExcelData[i]).split(',');
            	dsList.insertRow(i);
				for(var j = 0 ; j < colCount ; j++){
					arrStringfyJson[j] = arrStringfyJson[j].replace(/"/gi,'').replace(/'/gi,'').replace(/{/gi, '').replace(/}/gi, '');
					
					for(var k=0 ; k < colCount ; k++){
						var cell = 'cell'+k;
						if(arrStringfyJson[j].indexOf(cell)){
							var tempVal = arrStringfyJson[j].split(':')[1].replace(/"/gi,'');
							var tempKey = arrStringfyJson[j].split(':')[0].replace(/"/gi,'');
							
							switch(tempKey){
								case 'cell0' :
									dsList.setValue(i, 'CNSLTNT_ID', tempVal);
									break;
								case 'cell1' :
									dsList.setValue(i, 'CNSLTNT_NM', tempVal);
									break;
								case 'cell2' :
									dsList.setValue(i, 'WORK_YMD', tempVal);
									break;
								case 'cell3' :
									dsList.setValue(i, 'TIME0', tempVal);
									break;
								case 'cell4' :
									dsList.setValue(i, 'TIME1', tempVal);
									break;
								case 'cell5' :
									dsList.setValue(i, 'TIME2', tempVal);
									break;
								case 'cell6' :
									dsList.setValue(i, 'TIME3', tempVal);
									break;
								case 'cell7' :
									dsList.setValue(i, 'TIME4', tempVal);
									break;
								case 'cell8' :
									dsList.setValue(i, 'TIME5', tempVal);
									break;
								case 'cell9' :
									dsList.setValue(i, 'TIME6', tempVal);
									break;
								default :
									break;
							}
						}
					}
            	}
            	
            }
            //console.log('dsList Data : ',dsList.getRowDataRanged());
            //dsList.build(dsList.getRowDataRanged());
            var arrDsList = dsList.getRowDataRanged();
			var arrColNames = dsList.getColumnNames();
			var filterArrDsList = [];
			for (var i in arrDsList) {
				if (checkTimes(arrDsList[i])) {
					console.log(arrDsList[i]);
					if(app.lookup('dmSearch').getValue('DEPT_CD')=='325'){ //아웃리치인 경우
						if(!chkOutreachTimes(arrDsList[i])){
							var Msg = "하나의 동시간대 상담 종류를 설정 해주십시요.";
							util.Msg.alert(app, Msg, null, null, "상담 종류 안내");
							return;
						}
					}
					
					
					filterArrDsList.push(arrDsList[i]);
				}
			}
			dsList.clear();
			//해당 근무 연월 체크 
			for (var j in filterArrDsList) {
				dsList.addRowData(filterArrDsList[j]);
				var ckWorkYmd = dsList.getValue(j, 'WORK_YMD');
				if(ckWorkYmd.replace('-', ckWorkYmd).substr(0, 6)!=Number(util.DataMap.getValue(app, 'dmSearch', 'CRTR_YM'))){
					var Msg2 = '조회 연월과 파일에서의 근무 연월이 일치하지 않습니다.';
					util.Msg.alert(app, Msg2, null, null, "근무 연월 안내");
					return;
				}
				
			}
            doSave();
        }
    });
}
function chkOutreachTimes(param){
	var time = null;
	var cnt = 0;
	if(param.TIME0.trim() !=''){
		time = '0';
		cnt++;
	}
	if(param.TIME1.trim() !=''){
		time = '1';
		cnt++;
	}
	if(param.TIME2.trim() !=''){
		time = '2';
		cnt++;
	}
	if(param.TIME3.trim() !=''){
		time = '3';
		cnt++;
	}
	if(param.TIME4.trim() !=''){
		time = '4';
		cnt++;
	}
	if(param.TIME5.trim() !=''){
		time = '5';
		cnt++;
	}
	if(cnt >2)	return false;
	
	switch(time){
		case '0' :
			if(param.TIME0.trim() =='' || param.TIME1.trim() ==''){
				return false;
			}
			break;
		case '1' :
			if(param.TIME0.trim() =='' || param.TIME1.trim() ==''){
				return false;
			}
			break;
		case '2' :
			if(param.TIME2.trim() =='' || param.TIME3.trim() ==''){
				return false;
			}
			break;
		case '3' :
			if(param.TIME2.trim() =='' || param.TIME3.trim() ==''){
				return false;
			}
			break;
		case '4' :
			if(param.TIME4.trim() =='' || param.TIME5.trim() ==''){
				return false;
			}
			break;
		case '5' :
			if(param.TIME4.trim() =='' || param.TIME5.trim() ==''){
				return false;
			}
			break;
		
		default :
			break;
	}
	
		return true;
}

/*
 * "일괄생성(상담)" 버튼(btn1)에서 mousedown 이벤트 발생 시 호출.
 * 사용자가 컨트롤 위에 포인터를 위치한 상태로 마우스 버튼을 누를 때 발생하는 이벤트.
 */
function onBtn1Mousedown(e){
	var btn1 = e.control;
	
}
