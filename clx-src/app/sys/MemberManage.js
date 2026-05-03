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
	
    util.Submit.send(app, "subOnLoad", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        //alert("1");
        
        // 소속 기관
        //var cmb3 = app.lookup("cmb3");
        //cmb3.addItem(new cpr.controls.Item("- 직접 입력 -", "0"));
        
        // 소속 부서
        //var cmb4 = app.lookup("cmb4");
        //cmb4.addItem(new cpr.controls.Item("- 직접 입력 -", "0"));
        var dsOrganization = app.lookup("dsOrganization");
        if (dsOrganization.getRowCount() > 0) {
            var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() - 1);
            var newRowData = {
                "ORG_CODE": 0, 
                "ORG_NAME": "- 직접 입력 -"
            };
            insertRow.setRowData(newRowData);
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
	
	voRootIns.openDialog("app/sys/JusoModal", {
		height : 405,
		width : 680
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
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
	
	//var ipb1 = app.lookup("ipb1");
	//var id = ipb1.value;
	//alert(id);
	//if (id == null) {
		//alert("아이디를 입력해주세요.");
		//return;
	//}
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";		
	//} else {
		//checkVal.value = "사용가능";
	//}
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
	alert("1");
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
	alert("1");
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
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchInputSearch(/* cpr.events.CUIEvent */ e){
	/** 
	 * @type cpr.controls.SearchInput
	 */
	var searchInput = e.control;
	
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
	
	voRootIns.openDialog("app/sys/JusoModal", {
		height : 405,
		width : 680
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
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
function onIpb11Blur(/* cpr.events.CFocusEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb11 = e.control;

	var email = ipb11.value;
	//alert(email);
	
	// 값을 입력안한경우는 아예 체크를 하지 않는다. 
	if (email == null || email == '' || email == 'undefined') { 
		return;
	} 
	
	// 이메일 유효성 검사 
	if (! email_check(email)) { 
		alert('잘못된 형식의 이메일 주소입니다.'); 
		//$(this).focus(); 
		return false; 
	}

}

function email_check( email ) { 
	var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/; 
	return (email != null && email != '' && email != 'undefined' && regex.test(email)); 
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb16Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb16 = e.control;
	
	if (ipb16.displayText != null && ipb16.displayText.trim() != "") {
		ipb16.value = phoneFormatter(ipb16.displayText, 1);
	}
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb13Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb13 = e.control;
	
	if (ipb13.displayText != null && ipb13.displayText.trim() != "") {
		ipb13.value = phoneFormatter(ipb13.displayText, 1);
	}
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb18Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb18 = e.control;
	
	if (ipb18.displayText != null && ipb18.displayText.trim() != "") {
		ipb18.value = phoneFormatter(ipb18.displayText, 1);
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb7 = e.control;
    
    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    var dmSubOrgParam = app.lookup("dmSubOrgParam");
    dmSubOrgParam.setValue("orgCode", cmb7.value);
    dmSubOrgParam.setValue("engCtpvNm", "");
    dmSubOrgParam.setValue("ctpvSggCd", "");
    
    util.Submit.send(app, "subOrgSub1", function(){
        
        //var dsSubOrg1 = app.lookup("dsSubOrg1");
        
        //var insertRow = dsSubOrg1.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": cmb7.value,
            //"ENG_CTPV_NM": "0",
            //"CTPV_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg1.insertRowData(0, false, newRowData);
        
        var cmb3 = app.lookup("cmb3");
        cmb3.value = "";
        var cmb4 = app.lookup("cmb4");
        cmb4.value = "";
        var cmb5 = app.lookup("cmb5");
        cmb5.value = "";
    });
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange2(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb3 = e.control;
    
    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    var dmSubOrgParam = app.lookup("dmSubOrgParam");
    dmSubOrgParam.setValue("engCtpvNm", cmb3.value);
    dmSubOrgParam.setValue("ctpvSggCd", "");
    
    util.Submit.send(app, "subOrgSub2", function(){
        
        //var dsSubOrg2 = app.lookup("dsSubOrg2");
        
        //var insertRow = dsSubOrg2.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": dmSubOrgParam.getValue("orgCode"),
            //"ENG_CTPV_NM": "0",
            //"CTPV_SGG_CD": "",
            //"SGG_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg2.insertRowData(0, false, newRowData);
        
        var cmb4 = app.lookup("cmb4");
        cmb4.value = "";
        var cmb5 = app.lookup("cmb5");
        cmb5.value = "";
    });
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb4 = e.control;

    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    var dmSubOrgParam = app.lookup("dmSubOrgParam");
    dmSubOrgParam.setValue("ctpvSggCd", cmb4.value);
    
    util.Submit.send(app, "subOrgSub3", function(){
        
        //var dsSubOrg2 = app.lookup("dsSubOrg2");
        
        //var insertRow = dsSubOrg2.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": dmSubOrgParam.getValue("orgCode"),
            //"ENG_CTPV_NM": "0",
            //"CTPV_SGG_CD": "",
            //"SGG_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg2.insertRowData(0, false, newRowData);
        
        var cmb5 = app.lookup("cmb5");
        cmb5.value = "";
    });
}
