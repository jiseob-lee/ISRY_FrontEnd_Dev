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
	
	util.Submit.send(app, "subOnLoad", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        //alert("1");
        
        //var dsGender = app.lookup("dsGender");
        //var dataGender = dsGender.getRowDataRanged();
        //console.log("dataGender", dataGender);
        
        // 소속 기관
        //var cmb3 = app.lookup("cmb3");
        //cmb3.addItem(new cpr.controls.Item("- 직접 입력 -", "0"));
        
        // 소속 부서
        //var cmb4 = app.lookup("cmb4");
        //cmb4.addItem(new cpr.controls.Item("- 직접 입력 -", "0"));
        //var dsOrganization = app.lookup("dsOrganization");
        //if (dsOrganization.getRowCount() > 0) {
            //var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() - 1);
            //var newRowData = {
                //"ORG_CODE": 0, 
                //"ORG_NAME": "- 직접 입력 -"
            //};
            //insertRow.setRowData(newRowData);
        //}
        
        var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
        var dsOrgRegion = app.lookup("dsOrgRegion");
        
        var rowDatas = dsOrgRegion.getRowDataRanged();
        //console.log("rowDatas.length", rowDatas.length);
        var arrTmp = new Array();
        for (var i = 0; i < rowDatas.length; i++) {
            if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSido.pushRowData(newRowData);
                dsOrgRegionSido.commit();
                arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
            }
        }

        var cmb5 = app.lookup("cmb5");
        cmb5.value = "";
        var cmb6 = app.lookup("cmb6");
        cmb6.value = "";
        var cmb3 = app.lookup("cmb3");
        cmb3.value = "";
        
        app.getContainer().redraw();
        
    });
	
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
	
	//alert("rdb1 : " + app.lookup("rdb1").value);
	//return;
	
	var dmMemberInfo = app.lookup("dmMemberInfo");
	   dmMemberInfo.setValue("FLNM", app.lookup("ipb8").value);
	   dmMemberInfo.setValue("RRNO", app.lookup("ipb10").value);
	   dmMemberInfo.setValue("SXDC_SE_CD", app.lookup("rdb1").value);
	   dmMemberInfo.setValue("BRTH_YMD", app.lookup("dti1").value);
	   dmMemberInfo.setValue("WRD_TELNO", app.lookup("ipb5").value);
	   dmMemberInfo.setValue("MBL_TELNO", app.lookup("ipb12").value);
	   dmMemberInfo.setValue("EML_ADDR", app.lookup("ipb3").value);
	   dmMemberInfo.setValue("MSNGR_ID", app.lookup("ipb4").value);
	   dmMemberInfo.setValue("ZIP", app.lookup("ipbZipno").value);
	   dmMemberInfo.setValue("PST_ADDR", app.lookup("searchinputAddr").value);
	   dmMemberInfo.setValue("DADDR", app.lookup("ipbAddrDetail").value);
	//dmMemberInfo.setValue("COUNSELEE_YN", app.lookup("rdb3").value);
	   dmMemberInfo.setValue("OGDP_INST_CD", app.lookup("cmb3").value);
	   dmMemberInfo.setValue("OGDP_DEPT_CD", app.lookup("cmb4").value);
	//dmMemberInfo.setValue("ORG_NAME", app.lookup("ipb6").value);
	//dmMemberInfo.setValue("DEPT_NAME", app.lookup("ipb7").value);
	//dmMemberInfo.setValue("SUB_ORG_ID", app.lookup("cmb7").value);
	   dmMemberInfo.setValue("QLFC_SE_CD", app.lookup("cmb2").value);
	   dmMemberInfo.setValue("USER_ID", app.lookup("ipb1").value);
	   dmMemberInfo.setValue("USER_PSWD", app.lookup("ipb2").value);
	   dmMemberInfo.setValue("USER_PSWD2", app.lookup("ipb9").value);
	   dmMemberInfo.setValue("ID_DUPLICATE_CHECK", app.lookup("checkVal").value);
	   dmMemberInfo.setValue("MRG_YN", "");
	   dmMemberInfo.setValue("LAST_ACBG_SE_CD", "");
	//dmMemberInfo.setValue("FINAL_EDUCATION", app.lookup("ipb11").value);
	   dmMemberInfo.setValue("UNT_SYS_SE_CD", app.lookup("cmb9").value);
	//dmMemberInfo.setValue("", app.lookup("").value);
	
	//alert(app.lookup("ipb1").value);
    //alert(dmMemberInfo.getValue("USER_ID"));
    
    util.Submit.send(app, "subSaveMemberInfo", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
            
            //alert(dmMemberInfoCheck.getValue("resultStr"));
            
            if (dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                alert(dmMemberInfoCheck.getValue("resultStr"));
            } else {
                alert("회원 가입이 신청되었습니다.");
            }
        }
    });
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
		alert("아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";
	//} else {
		//checkVal.value = "사용가능";
	//}


    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("checkVal");
        
        //alert("idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용가능";
        } else {
            checkVal.value = "";
        }
    });

}

function phoneFormatter(num, type) {

	var regex = /[^0-9]/g;				// 숫자가 아닌 문자열을 선택하는 정규식
	num = num.replace(regex, "");
	//console.log("num", num);
	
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
function onIpb7Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb7 = e.control;
	
	//alert(ipb3.displayText);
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
	
	//alert(ipb3.displayText);
	if (ipb6.displayText != null && ipb6.displayText.trim() != "") {
		ipb6.value = phoneFormatter(ipb6.displayText, 1);
	}
}


function email_check( email ) { 
	var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/; 
	return (email != null && email != '' && email != 'undefined' && regex.test(email)); 
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchInputClick2(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.SearchInput
	 */
	var searchInput = e.control;
	
    util.Dialog.open(app, "app/sys/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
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
    
    /*
	var voRootIns = app.getRootAppInstance();
	voRootIns.openDialog("app/sys/JusoModal", {
		height : 485,
		width : 690
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
			var voRtrnVal = e.returnValue;
			//alert(voRtrnVal);
			//alert(dialog.returnValue);
			
			var tmpArr = dialog.returnValue.split("|");
			
			var searchinputAddr = app.lookup("searchinputAddr");
			searchinputAddr.value = tmpArr[0];
			var ipbAddrDetail = app.lookup("ipbAddrDetail");
			ipbAddrDetail.value = tmpArr[1];
			var ipbZipno = app.lookup("ipbZipno");
			ipbZipno.value = tmpArr[2];
		});
	});
	*/
    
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
    
    
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", cmb3.value);
    
    util.Submit.send(app, "subSelectDept", function(){
        
        var dsOrgDept = app.lookup("dsOrgDept");
        
        //var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
        //var newRowData = {
            //"ORG_CODE": cmb3.value,
            //"DEPT_ID": 0,
            //"DEPT_NAME": "- 직접 입력 -"
        //};
        //insertRow.setRowData(newRowData);
    });
    
    
    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    //var dmSubOrgParam = app.lookup("dmSubOrgParam");
    //dmSubOrgParam.setValue("orgCode", cmb3.value);
    //dmSubOrgParam.setValue("engCtpvNm", "");
    //dmSubOrgParam.setValue("ctpvSggCd", "");
    
    //util.Submit.send(app, "subOrgSub1", function(){
        
        //var dsSubOrg3 = app.lookup("dsSubOrg3");
        //var values = dsSubOrg3.getRowDataRanged();
        //console.log("values", values);
        
        //var insertRow = dsSubOrg1.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": cmb3.value,
            //"ENG_CTPV_NM": "0",
            //"CTPV_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg1.insertRowData(0, false, newRowData);
        
        //var cmb5 = app.lookup("cmb5");
        //cmb5.value = "";
        //var cmb6 = app.lookup("cmb6");
        //cmb6.value = "";
        //var cmb7 = app.lookup("cmb7");
        //cmb7.value = "";
    //});
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb5Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb5 = e.control;
    
    //alert(ipb3.displayText);
    if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        ipb5.value = phoneFormatter(ipb5.displayText, 1);
    }
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb3Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb3 = e.control;
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb5 = e.control;
    
    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    //var dmSubOrgParam = app.lookup("dmSubOrgParam");
    //dmSubOrgParam.setValue("engCtpvNm", cmb5.value);
    //dmSubOrgParam.setValue("ctpvSggCd", "");
    
    //util.Submit.send(app, "subOrgSub2", function(){
        
        //var dsSubOrg2 = app.lookup("dsSubOrg2");
        //var values = dsSubOrg2.getRowDataRanged();
        //console.log("values2", values);
        
        //var insertRow = dsSubOrg2.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": dmSubOrgParam.getValue("orgCode"),
            //"ENG_CTPV_NM": "0",
            //"CTPV_SGG_CD": "",
            //"SGG_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg2.insertRowData(0, false, newRowData);
        
        //var cmb6 = app.lookup("cmb6");
        //cmb6.value = "";
        //var cmb7 = app.lookup("cmb7");
        //cmb7.value = "";
    //});
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb5.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb6 = app.lookup("cmb6");
    cmb6.value = "";
    var cmb3 = app.lookup("cmb3");
    cmb3.value = "";
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clearFilter();
    if (cmb5.value != null && cmb5.value != "") {
    	dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb5.value + "'");
    }
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    util.Control.redraw(app, ["cmb6"]);
    
    //app.getContainer().redraw();
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb6 = e.control;
    
    // 기관을 선택할 때 하부 조직 콤보를 세팅한다.
    //var dmSubOrgParam = app.lookup("dmSubOrgParam");
    //dmSubOrgParam.setValue("ctpvSggCd", cmb6.value);
    
    //util.Submit.send(app, "subOrgSub3", function(){
        
        //var dsSubOrg3 = app.lookup("dsSubOrg3");
        //var values = dsSubOrg3.getRowDataRanged();
        //console.log("values3", values);
        
        //var insertRow = dsSubOrg2.insertRow(0);
        //var newRowData = {
            //"ORG_CODE": dmSubOrgParam.getValue("orgCode"),
            //"ENG_CTPV_NM": "0",
            //"CTPV_SGG_CD": "",
            //"SGG_NM": "- 선택 -"
        //};
        //insertRow.setRowData(newRowData);
        //dsSubOrg2.insertRowData(0, false, newRowData);
        
        //var cmb7 = app.lookup("cmb7");
        //cmb7.value = "";
    //});
    
    var cmb3 = app.lookup("cmb3");
    cmb3.value = "";
    
    var cmb5 = app.lookup("cmb5");
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clearFilter();
    if (cmb6.value != null && cmb6.value != "") {
    	dsOrganization.setFilter("RGN_SE_CD == '" + cmb6.value + "'");
    } else if (cmb5.value != null && cmb5.value != "") {
    	dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb5.value + "'");
    }
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb3Blur2(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb3 = e.control;
    
    var email = ipb3.value;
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


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb12Keyup2(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb12 = e.control;
        
    //alert(ipb3.displayText);
    if (ipb12.displayText != null && ipb12.displayText.trim() != "") {
        ipb12.value = phoneFormatter(ipb12.displayText, 1);
    }
}

function juminCheck(val) {
    //let frm = document.myform;  // 폼 받아오기
    //let jumin = frm.juminNum.value;  // 폼의 juminNum 값 가져오기
    var jumin = val.replace(/\D/g, '').split('');  // 주민등록번호를 한자리씩 쪼개서 배열에 담기
    var charr = [2,3,4,5,6,7,8,9,2,3,4,5];  // 곱해줄 숫자 배열

    // 1. 각 자리에 2,3,4,5,6,7,8,9,2,3,4,5 를 곱해줌. 단, 마지막 자리는 빼놓음.
    for (var i=0; i < jumin.length - 1; i++) {
        jumin[i] = jumin[i] * charr[i];
    }
    var juminlast = jumin[jumin.length - 1];  // 주민등록번호 마지막자리 따로 빼두기

    // 2. 각 자리의 숫자를 모두 더함
    var sum = 0;
    for (var i=0; i < jumin.length - 1; i++) {
        sum += jumin[i];
    }

    // 3. 11로 나눈 나머지 값을 구함
    sum = sum % 11;

    // 4. 11에서 결과값을 뺌 (단, 마지막 결과가 두자리인 경우 다시 10으로 나눈 나머지 값을 구함)
    sum = 11 - sum;

    if (sum > 9) {
        sum = sum % 10;
    }

    // 5. 결과가 주민등록번호 마지막 자리와 일치하면 유효한 주민등록번호임.
    if (sum == juminlast) {  
        // 결과값과 주민등록번호 마지막 번호가 일치한다면
        // id 가 result 인 Element 에 해당 값 삽입
        //document.getElementById('result').innerHTML = '유효한 주민등록번호 입니다.';
        return true;
    } else if (sum != juminlast && juminlast != undefined) {
        // 결과값과 주민등록번호 마지막 번호가 일치하지 않는다면
        // id 가 result 인 Element 에 해당 값 삽입
        //document.getElementById('result').innerHTML = '유효하지 않은 주민등록번호 입니다.';
        return false;
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb10Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb10 = e.control;
    //alert("1");
    var result = juminCheck(ipb10.value);
    
    if (!result) {
        alert("주민등록번호가 유효하지 않습니다.");
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb9 = e.control;
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("unitSystem", cmb9.value);
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

			var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
            var cmb5 = app.lookup("cmb5");
            cmb5.value = "";
            var cmb6 = app.lookup("cmb6");
            cmb6.value = "";
            var cmb3 = app.lookup("cmb3");
            cmb3.value = "";

            util.Control.redraw(app, ["cmb5", "cmb6", "cmb3"]);
        }
    });
    
}
