/************************************************
 * ExmModal.js
 * Created at 2021. 10. 27. 오후 12:39:09.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

var keyword = "";

/*
 * "주소 검색" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;

	var dsSearchResult = app.lookup("dsSearchResult");
	dsSearchResult.clear();
	
	var grd1 = app.lookup("grd1");
	grd1.style.css({"display" : "inline"});
	//grd1.show();
	
	grd1.noDataMessage = "";
	
	var grp2 = app.lookup("grp2");
	grp2.style.css({"display" : "none"});
	//grp2.hide();
	
	var ipb1 = app.lookup("ipb1");
	keyword = ipb1.value;
	
	if (ipb1.value == null || ipb1.value.trim() == "") {
		return;
	}
	
	var dmKeyword = app.lookup("dmKeyword");
	dmKeyword.setValue("keyword", ipb1.value);

    util.Submit.send(app, "subJusoSearch", function(){	
	//app.lookup("subJusoSearch").send().then(function () {
		if (dsSearchResult.getRowCount() == 0) {
			//alert("검색 결과가 없습니다.");
			//dsSearchResult.
			//var colLayout = grd1.getColumnLayout();
			//console.log("colLayout.detail", colLayout.detail);
			//alert();
			//colLayout.detail[0].colSpan = 6;
			//colLayout.detail[1].colSpan = 0;
			//colLayout.detail[2].colSpan = 0;
			//colLayout.detail = [{cellIndex: 0, rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 6}];
			//console.log("colLayout.detail", colLayout.detail);
			//grd1.setColumnLayout(colLayout);
			//grd1.redraw();
			grd1.noDataMessage = "검색된 주소가 없습니다.";
		}
	});
	
	//getAddr();
}


function getAddr() {

	// 적용예 (api 호출 전에 검색어 체크) 	
	if (!checkSearchedWord()) {
		return ;
	}

	var serialized = "currentPage=1&countPerPage=10&resultType=json&confmKey=TESTJUSOGOKR&keyword=" + keyword;
	
	$.ajax({
		 url :"https://www.juso.go.kr/addrlink/addrLinkApiJsonp.do"  //인터넷망
		,type:"post"
		,data: serialized
		,dataType:"jsonp"
		,crossDomain:true
		,success:function(jsonStr) {
			$("#list").html("");
			var errCode = jsonStr.results.common.errorCode;
			var errDesc = jsonStr.results.common.errorMessage;
			if (errCode != "0") {
				alert(errCode + "=" + errDesc);
			} else {
				if (jsonStr != null) {
					makeListJson(jsonStr);
				}
			}
		}
	    ,error: function(xhr,status, error) {
	    	alert("에러발생");
	    }
	});
}

function makeListJson(jsonStr) {
	
	var jusoDataset = app.lookup("jusoDataset");
	
	jusoDataset.clear();
	
	//var htmlStr = "";
	//htmlStr += "<table>";
	$(jsonStr.results.juso).each(function(){

		var insertRow = jusoDataset.addRow();
			
		var newRowData = {
			"roadAddr": this.roadAddr, 
			"roadAddrPart1": this.roadAddrPart1, 
			"roadAddrPart2": this.roadAddrPart2,
			"jibunAddr": this.jibunAddr,
			"engAddr": this.engAddr,
			"zipNo": this.zipNo,
			"admCd": this.admCd,
			"rnMgtSn": this.rnMgtSn,
			"bdMgtSn": this.bdMgtSn,
			"detBdNmList": this.detBdNmList,
			"bdNm": this.bdNm,
			"bdKdcd": this.bdKdcd,
			"siNm": this.siNm,
			"sggNm": this.sggNm,
			"emdNm": this.emdNm,
			"liNm": this.liNm,
			"rn": this.rn,
			"udrtYn": this.udrtYn,
			"buldMnnm": this.buldMnnm,
			"buldSlno": this.buldSlno,
			"mtYn": this.mtYn,
			"lnbrMnnm": this.lnbrMnnm,
			"lnbrSlno": this.lnbrSlno,
			"emdNo": this.emdNo
		};
		
		insertRow.setRowData(newRowData);
		
//		htmlStr += "<tr>";
//		htmlStr += "<td>"+this.roadAddr+"</td>";
//		htmlStr += "<td>"+this.roadAddrPart1+"</td>";
//		htmlStr += "<td>"+this.roadAddrPart2+"</td>";
//		htmlStr += "<td>"+this.jibunAddr+"</td>";
//		htmlStr += "<td>"+this.engAddr+"</td>";
//		htmlStr += "<td>"+this.zipNo+"</td>";
//		htmlStr += "<td>"+this.admCd+"</td>";
//		htmlStr += "<td>"+this.rnMgtSn+"</td>";
//		htmlStr += "<td>"+this.bdMgtSn+"</td>";
//		htmlStr += "<td>"+this.detBdNmList+"</td>";
//		/** API 서비스 제공항목 확대 (2017.02) **/
//		htmlStr += "<td>"+this.bdNm+"</td>";
//		htmlStr += "<td>"+this.bdKdcd+"</td>";
//		htmlStr += "<td>"+this.siNm+"</td>";
//		htmlStr += "<td>"+this.sggNm+"</td>";
//		htmlStr += "<td>"+this.emdNm+"</td>";
//		htmlStr += "<td>"+this.liNm+"</td>";
//		htmlStr += "<td>"+this.rn+"</td>";
//		htmlStr += "<td>"+this.udrtYn+"</td>";
//		htmlStr += "<td>"+this.buldMnnm+"</td>";
//		htmlStr += "<td>"+this.buldSlno+"</td>";
//		htmlStr += "<td>"+this.mtYn+"</td>";
//		htmlStr += "<td>"+this.lnbrMnnm+"</td>";
//		htmlStr += "<td>"+this.lnbrSlno+"</td>";
//		htmlStr += "<td>"+this.emdNo+"</td>";
//		htmlStr += "</tr>";
	});
	//htmlStr += "</table>";
	//$("#list").html(htmlStr);
}

//특수문자, 특정문자열(sql예약어의 앞뒤공백포함) 제거
function checkSearchedWord() {
	if (keyword.length > 0) {
		//특수문자 제거
		var expText = /[%=><]/ ;
		if (expText.test(keyword) == true) {
			alert("특수문자를 입력 할수 없습니다.") ;
			keyword = keyword.split(expText).join(""); 
			return false;
		}
		
		//특정문자열(sql예약어의 앞뒤공백포함) 제거
		var sqlArray = new Array(
			//sql 예약어
			"OR", "SELECT", "INSERT", "DELETE", "UPDATE", "CREATE", "DROP", "EXEC",
             		 "UNION",  "FETCH", "DECLARE", "TRUNCATE" 
		);
		
		var regex;
		for (var i=0; i<sqlArray.length; i++) {
			regex = new RegExp(sqlArray[i], "gi");
			
			if (regex.test(keyword)) {
			    alert("\"" + sqlArray[i]+"\"와(과) 같은 특정문자로 검색할 수 없습니다.");
				keyword = keyword.replace(regex, "");
				return false;
			}
		}
	}
	return true;
}



/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd1 = e.control;
	
	// 현재 선택된 행을 가져옵니다.
	var selectedRow = grd1.getSelectedRow();
	// 선택된 행의 'A'컬럼의 값을 가져옵니다.
	//alert(selectedRow.getValue("roadAddr"));

	var ipb2 = app.lookup("ipb2");
	ipb2.value = selectedRow.getValue("addr");

	var ipb3 = app.lookup("ipb3");
	ipb3.value = "";

	var grd1 = app.lookup("grd1");
	grd1.style.css({"display" : "none"});
	//grd1.show();
	
	var grp2 = app.lookup("grp2");
	grp2.style.css({"display" : "inline"});
	//grp2.hide();
	
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	var grp2 = app.lookup("grp2");
	grp2.style.css({"display" : "none"});	
}


/*
 * "주소 입력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;
	
	var ipb2 = app.lookup("ipb2");
	var juso1 = ipb2.value;
	juso1 = juso1.trim();
	
	var ipb3 = app.lookup("ipb3");
	var juso2 = ipb3.value;
	juso2 = juso2 == null ? "" : juso2.trim();
	//app.returnValue = "111";

	var grd1 = app.lookup("grd1");
	var selectedRow = grd1.getSelectedRow();
	//alert(selectedRow.getValue("zipNo"));
	
	app.getHost().returnValue = juso1+ "|" + juso2 + "|" + selectedRow.getValue("zipNo") 
	   + "|" + selectedRow.getValue("sidoName") + "|" + selectedRow.getValue("sigunguName");
	
	app.close();
	
	///** @type cpr.controls.SearchInput */
	//var juso = app.getAppProperty("juso");
	//juso.value = "1111";
	
	//var app1 = app.getAppInstance();
	//app.returnValue = "1111";
}


/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb1 = e.control;
	
	if (e.keyCode == 13) {
		app.lookup("btn2").click();
	}
}
