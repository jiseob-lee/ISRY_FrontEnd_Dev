/************************************************
 * memJoin.js
 * Created at 2021. 10. 27. 오전 9:18:31.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	//var mse1 = app.lookup("mse1");
	
	/* 사용자 정의 패턴을 추가 */
	//mse1.addCustomPattern("k", /(\d){3,4}/);
	//mse1.mask = "000-k-0000"
	
	// 회원 가입 사용자 상태 코드 콤보
	//var cmb1 = app.lookup("cmb1");
	//var dataset1 = app.lookup("ds1");
	//cmb1.setItemSet(dataset1, {label: "label", value: "value"});
	
	//var dataset = app.lookup("ds5");
	
	// 기관 구분 콤보
	//var cmb2 = app.lookup("cmb2");
	//cmb2.setItemSet(dataset, {label: "label", value: "value"});
	//cmb2.setFilter("parent == 'root'");
	
	// 업무 구분 콤보
	//var cmb3 = app.lookup("cmb3");
	//cmb3.setItemSet(dataset, {label: "label", value: "value"});
	//cmb3.setFilter("parent == '1'");
	
	// 권한 설정 범위 콤보
	//var cmb4 = app.lookup("cmb4");
	//cmb4.setItemSet(dataset, {label: "label", value: "value"});
	//cmb4.setFilter("parent == '1'");
	
	//var grd1 = app.lookup("grd1");
	
	//grd1.addEventListener("click", function(e){
		//alert("2");
		//var index = util.Grid.getIndex(app, "grd1");
		//alert("index : " + index);
		
		//alert(e.target.tagName);
		//var $btn = $(e.target);
		//alert($btn.prop('tagName'));
		//var btn3 = app.lookup("btn3");
		//alert("typeof btn3 : " + typeof btn3);
		//btn3.addEventListener("click", function(e){
			//btn3.value = "tomatoSystem";
			//alert(btn3.value);
		//});
		//console.log(e.control);
		//console.log(e.control.xhr.response) // response값 정상적으로 출력
	//});
	
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
			util.Control.redraw(app, ["opt9"]);
						
			var dmUserInfo = app.lookup("dmUserInfo");
			if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
				var grp4 = app.lookup("grp4");
				grp4.visible = false;
				
				var grp6 = app.lookup("grp6");
				grp6.visible = true;
			}
			
		}
	});
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchInputClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.SearchInput
	 */
	var searchInput = e.control;
	
	var voRootIns = app.getRootAppInstance();
	
	voRootIns.openDialog("app/itgcms/sysmgmt/05_user/JusoModal", {
		height : 405,
		width : 680
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
			//TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
			var voRtrnVal = e.returnValue;
			//alert(voRtrnVal);
			//alert(dialog.returnValue);
			
			var juso = app.lookup("juso");
			juso.value = dialog.returnValue;
		});
	});
}



/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;
	
	//alert("1");
	$.alert('안녕하세요! 빌리블입니다<br/>info@billible.co.kr로 궁금한 점은 문의하세요', {em:'Billible', title:'인사'});
}


/*
 * "중복 확인" 아웃풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOutputClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Output
	 */
	var output = e.control;
	
	/*
	var dm1 = app.lookup("dm1");
	var check = dm1.getValue("check");
	//alert(check);
	var checkVal = app.lookup("checkVal");
	if (check == 1) {
		checkVal.value = "사용가능";		
	} else {
		checkVal.value = "사용불가";
	}
	*/
	
	var ipb1 = app.lookup("ipb1");
	var id = ipb1.value;
	//alert(id);
	if (id == null) {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var checkVal = app.lookup("checkVal");
	if (id == "test") {
		checkVal.value = "사용불가";		
	} else {
		checkVal.value = "사용가능";
	}
}

function phoneFormatter(num, type) {

	var regex = /[^0-9]/g;				// 숫자가 아닌 문자열을 선택하는 정규식
	num = num.replace(regex, "");
	console.log("num", num);
	
   var formatNum = '';

   try{

      if (num.length == 11) {
         if (type == 0) {
            formatNum = num.replace(/(\d{3})(\d{4})(\d{4})/, '$1-****-$3');
         } else {
            formatNum = num.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
         }
      } else if (num.length == 8) {
         formatNum = num.replace(/(\d{4})(\d{4})/, '$1-$2');
      } else {
         if (num.indexOf('02') == 0) {
            if (type == 0) {
               formatNum = num.replace(/(\d{2})(\d{3,4})(\d{4})/, '$1-****-$3');
            } else {
               formatNum = num.replace(/(\d{2})(\d{3,4})(\d{4})/, '$1-$2-$3');
            }
         } else {
            if (type == 0) {
               formatNum = num.replace(/(\d{3})(\d{3})(\d{4})/, '$1-***-$3');
            } else {
               formatNum = num.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
            }
         }
      }
   } catch(e) {
      formatNum = num;
      console.log(e);
   }

   return formatNum;

}
//출처: https://sesok808.tistory.com/551 [살아가는 그 이유]




/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb3Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb3 = e.control;
	
	//alert(ipb3.displayText);
	if (ipb3.displayText != null && ipb3.displayText.trim() != "") {
		ipb3.value = phoneFormatter(ipb3.displayText, 1);
	}
}



/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	// 기관 구분 콤보
	//var cmb2 = app.lookup("cmb2");
	//var cmb2Value = cmb2.getSelection()[0].label;
	//var cmb2Value = cmb2.label;
	
	// 업무 구분 콤보
	//var cmb3 = app.lookup("cmb3");
	//var cmb3Value = cmb3.getSelection()[0].label;
	//var cmb3Value = cmb3.label;

	// 권한 설정 범위 콤보
	//var cmb4 = app.lookup("cmb4");
	//var cmb4Value = cmb4.getSelection()[0].label;
	
	// 조직 업무 내용 세팅
	/*
	if (cmb2Value != "" && cmb3Value != "") { 
		var txa1 = app.lookup("txa1");
		var txa1Value = txa1.value;
		if (txa1Value != null && txa1Value != "") {
			txa1Value = txa1Value + "\n";
			txa1.value = txa1Value + cmb2Value + " - " + cmb3Value;
		} else {
			txa1.value = cmb2Value + " - " + cmb3Value;
		}
	}
	*/
	
	//var ds4 = app.lookup("ds4");
	// 신규행 추가시에도, 추가한 신규 Row를 반환합니다.
	// 아래는 2번째 행 뒤에 신규행을 추가하도록 하였습니다.
	//var addedRow = ds4.addRow();
	// 신규Row에도 바로 접근하여 원하는 값을 설정할 수 있습니다.
	//var newRowData = {"org": cmb2Value, "work": cmb3Value, "right": cmb4Value};
	//addedRow.setRowData(newRowData);
	// 물론 insertRow 외에도 addRow, addRowData, pushRowData, insertRowData 도 
	// 위와 같이 Row를 반환합니다.

	//var grd1 = app.lookup("grd1");
	//grd1.redraw();
	//grd1.clearSelection();
}


/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	// 소속 기관 콤보
	//var cmb2 = app.lookup("cmb2");
	//var cmb2Value = cmb2.getSelection()[0].label;
	//var cmb2Value = cmb2.label;
	
	// 해당 업무 콤보
	//var cmb3 = app.lookup("cmb3");
	//var cmb3Value = cmb3.getSelection()[0].label;
	//var cmb3Value = cmb3.label;

	// 조직 업무 내용 세팅
	/*
	if (cmb2Value != "" && cmb3Value != "") { 
		var txa1 = app.lookup("txa1");
		var txa1Value = txa1.value;
		if (txa1Value != null && txa1Value != "") {
			txa1Value = txa1Value + "\n";
			txa1.value = txa1Value + cmb2Value + " - " + cmb3Value;
		} else {
			txa1.value = cmb2Value + " - " + cmb3Value;
		}
	}
	*/
	
	//var ds4 = app.lookup("ds4");
	// 신규행 추가시에도, 추가한 신규 Row를 반환합니다.
	// 아래는 2번째 행 뒤에 신규행을 추가하도록 하였습니다.
	//var addedRow = ds4.addRow();
	// 신규Row에도 바로 접근하여 원하는 값을 설정할 수 있습니다.
	//var newRowData = {"org": cmb2Value, "work": cmb3Value};
	//addedRow.setRowData(newRowData);
	// 물론 insertRow 외에도 addRow, addRowData, pushRowData, insertRowData 도 
	// 위와 같이 Row를 반환합니다.

	//var grd1 = app.lookup("grd1");
	//grd1.redraw();
	//grd1.clearSelection();
}



/*
 * "Button" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn3 = e.control;
	
	//var index = util.Grid.getIndex(app, "grd1");
	//alert("1");
	//console.log("index", index);
	//alert(index);
	
	//var grd1 = app.lookup("grd1");
	
	//grd1.addEventListener("selection-change", function(e){
		//console.log(e.control);
		//console.log(e.control.xhr.response) // response값 정상적으로 출력
	//});

}


/*
 * "Button" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	//var btn3 = e.control;
	//alert("1");
}


/*
 * "Button" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click3(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn3 = e.control;
	//var grd1 = app.lookup("grd1");
}


/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd1 = e.control;
	
	console.log("cellIndex : " + e.cellIndex + "\nrowIndex : " + e.rowIndex);
	//alert(e.target.tagName);
	var ds4 = app.lookup("ds4");
	if (e.cellIndex == 3) {
		ds4.realDeleteRow(e.rowIndex);
	}
}



/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb2 = e.control;
	//var cmb2 = app.lookup("cmb2");

	//var dataset = app.lookup("ds5");
	
	//alert(cmb2.value);
	
	// 업무 구분 콤보
	//var cmb3 = app.lookup("cmb3");
	//cmb3.setItemSet(dataset, {label: "name", value: "value"});
	//cmb3.clearFilter();
	//cmb3.clearSelection();
	//cmb3.setFilter("parent == '" + cmb2.value + "'");
	
	// 권한 설정 범위 콤보
	//var cmb4 = app.lookup("cmb4");
	//cmb4.clearFilter();
	//cmb4.clearSelection();
	//cmb4.setFilter("parent == '1'");	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb3 = e.control;
	//var cmb3 = app.lookup("cmb3");
	
	// 권한 설정 범위 콤보
	//var cmb4 = app.lookup("cmb4");
	//cmb4.clearFilter();
	//cmb4.clearSelection();
	//cmb4.setFilter("parent == '" + cmb3.value + "'");	
}


/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn4 = e.control;
	
	var result = util.Grid.getCheckOrSelectedRowIndex(app, "grd1");
	
	console.log("result", result);
	console.log(typeof result[0]);

	var ds4 = app.lookup("ds4");
	
	if (result != null) {
		for (var i = result.length - 1; i >= 0; i--) {
			console.log("i", i);
			ds4.realDeleteRow(i);
		}
	}
}


/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb12ValueChange(/* cpr.events.CValueChangeEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb12 = e.control;

}


/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb7ValueChange(/* cpr.events.CValueChangeEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb7 = e.control;
	
}


/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb6ValueChange(/* cpr.events.CValueChangeEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb6 = e.control;

}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb12Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb12 = e.control;

	if (ipb12.displayText != null && ipb12.displayText.trim() != "") {
		ipb12.value = phoneFormatter(ipb12.displayText, 1);
	}	
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb7Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb7 = e.control;

	if (ipb7.displayText != null && ipb7.displayText.trim() != "") {
		ipb7.value = phoneFormatter(ipb7.displayText, 1);
	}	
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb6Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb6 = e.control;

	if (ipb6.displayText != null && ipb6.displayText.trim() != "") {
		ipb6.value = phoneFormatter(ipb6.displayText, 1);
	}	
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onJusoClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.SearchInput
	 */
	var juso = e.control;

	var voRootIns = app.getRootAppInstance();
	
	voRootIns.openDialog("app/itgcms/sysmgmt/05_user/JusoModal", {
		height : 405,
		width : 680
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
			//TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
			var voRtrnVal = e.returnValue;
			//alert(voRtrnVal);
			//alert(dialog.returnValue);
			
			var juso = app.lookup("juso");
			juso.value = dialog.returnValue;
		});
	});	
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb5Blur(/* cpr.events.CFocusEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb5 = e.control;
	
	var email = ipb5.value;
	//alert(email);
	
	// 값을 입력안한경우는 아예 체크를 하지 않는다. 
	if (email == null || email == '' || email == 'undefined') { 
		return;
	} 
	
	// 이메일 유효성 검사 
	if (! email_check(email)) { 
		util.Msg.alert(app, '잘못된 형식의 이메일 주소입니다.'); 
		//$(this).focus(); 
		return false; 
	}

}

function email_check( email ) { 
	var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/; 
	return (email != null && email != '' && email != 'undefined' && regex.test(email)); 
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
	var btn1 = e.control;
	
	util.Submit.send(app, "subCheck", function(pbSuccess) {
		if (pbSuccess) {
			
			var subCheck = app.lookup("subCheck");
			//var appId = subCheck.getMetadata("uri");
			var msg = subCheck.getMetadata("msg");
						
			if (msg != null) {
				util.Msg.alert(app, msg);
			} else {
				var grp4 = app.lookup("grp4");
				grp4.visible = false;
				
				var grp6 = app.lookup("grp6");
				grp6.visible = true;
			}
			
		}
	});
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click3(e){
	var btn1 = e.control;
	
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click4(e){
	var btn1 = e.control;
	
	util.Submit.send(app, "subCheck", function(pbSuccess) {
		if (pbSuccess) {
			
			var subCheck = app.lookup("subCheck");
			//var appId = subCheck.getMetadata("uri");
			var msg = subCheck.getMetadata("msg");
						
			if (msg != null) {
				util.Msg.alert(app, msg);
			} else {
				var grp4 = app.lookup("grp4");
				grp4.visible = false;
				
				var grp6 = app.lookup("grp6");
				grp6.visible = true;
			}
			
		}
	});
}

/*
 * "비밀번호 변경" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
	var btn5 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/ChangePassword", "비밀번호 변경", 640, 360, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue != "") {
	        
	        var tmpArr = dialog.returnValue.split("|");
	        
	        var searchinputAddr = app.lookup("searchinputAddr");
	        searchinputAddr.value = tmpArr[0];
	        var ipbAddrDetail = app.lookup("ipbAddrDetail");
	        ipbAddrDetail.value = tmpArr[1];
	        var ipbZipno = app.lookup("ipbZipno");
	        ipbZipno.value = tmpArr[2];
        }
    });
    
}

/*
 * "단위 시스템 입력" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
	var btn6 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/UserUnitSystem", "사용자 단위 시스템 입력", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue != "") {
	        
	        var dsList = app.lookup("dsList");
	        
	        var tmpList = dialog.returnValue.split("&");
	        
	        for (var i=0; i < tmpList.length; i++) {
	        	
	        	var tmpArr = tmpList[i].split("|");
	        	
				var rowData = {
					"UNIT_SYSTEM" : tmpArr[0],
					"ORG" : tmpArr[1],
					"DEPT" : tmpArr[2],
					"UNIT_SYSTEM_CD" : tmpArr[3],
					"ORG_CD" : tmpArr[4],
					"DEPT_CD" : tmpArr[5]
				};
				
	        	dsList.addRowData(rowData);
	        }
	        
	        dsList.commit();
        }
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddrSearch(e){
	var searchinputAddr = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
	        
	        /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
	        
	        var searchinputAddr = app.lookup("searchinputAddr");
	        searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
	        var ipbAddrDetail = app.lookup("ipbAddrDetail");
	        ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
	        var ipbZipno = app.lookup("ipbZipno");
	        ipbZipno.value = returnValue.getValue("ZIP_NO");
        }
    });
    
}

/*
 * "비밀번호 찾기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e){
	var btn4 = e.control;
	
    util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/FindPassword.clx", "비밓번호 찾기", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}
